package com.caffefood.payment.service;

import com.caffefood.payment.dto.PaymentDtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentService {

    private static final Set<String> VALID_METHODS = Set.of("CASH", "QR_TRANSFER", "CARD", "E_WALLET");

    private final JdbcTemplate jdbcTemplate;

    public PaymentService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<InvoiceDto> listInvoices() {
        String sql = """
                SELECT i.id, i.invoice_number, i.order_id, o.order_code, t.name AS table_name,
                       i.subtotal, i.vat_rate, i.vat_amount, i.discount_amount, i.total_amount,
                       i.status, i.cashier_user_id, i.issued_at
                FROM invoices i
                JOIN orders o ON o.id = i.order_id
                LEFT JOIN dining_tables t ON t.id = o.table_id
                ORDER BY i.issued_at DESC, i.id DESC
                """;
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
        return rows.stream().map(this::mapInvoiceRow).toList();
    }

    @Transactional(readOnly = true)
    public InvoiceDto getInvoiceByOrderId(Long orderId) {
        String sql = """
                SELECT i.id, i.invoice_number, i.order_id, o.order_code, t.name AS table_name,
                       i.subtotal, i.vat_rate, i.vat_amount, i.discount_amount, i.total_amount,
                       i.status, i.cashier_user_id, i.issued_at
                FROM invoices i
                JOIN orders o ON o.id = i.order_id
                LEFT JOIN dining_tables t ON t.id = o.table_id
                WHERE i.order_id = ?
                LIMIT 1
                """;
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, orderId);
        if (rows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Chưa có hóa đơn cho đơn hàng này");
        }
        return mapInvoiceRow(rows.get(0));
    }

    @Transactional
    public InvoiceDto processPayment(ProcessPaymentRequest request) {
        if (request.orderId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thiếu mã đơn hàng");
        }
        String method = request.paymentMethod() == null ? "CASH" : request.paymentMethod().trim().toUpperCase();
        if (!VALID_METHODS.contains(method)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phương thức thanh toán không hợp lệ: " + method);
        }

        // Load order
        List<Map<String, Object>> orderRows = jdbcTemplate.queryForList(
                "SELECT id, order_code, table_id, status, subtotal, discount_amount, total_amount FROM orders WHERE id = ?",
                request.orderId());
        if (orderRows.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng");
        }
        Map<String, Object> order = orderRows.get(0);
        String prevOrderStatus = String.valueOf(order.get("status"));
        Long tableId = ((Number) order.get("table_id")).longValue();
        BigDecimal subtotal = toBigDecimal(order.get("subtotal"));

        if ("CANCELLED".equals(prevOrderStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể thanh toán đơn hàng đã bị hủy");
        }

        // Check existing invoice
        List<Map<String, Object>> existingInvoices = jdbcTemplate.queryForList(
                "SELECT id, status, total_amount FROM invoices WHERE order_id = ? LIMIT 1",
                request.orderId());

        Long invoiceId;
        BigDecimal finalTotal;

        if (!existingInvoices.isEmpty()) {
            Map<String, Object> inv = existingInvoices.get(0);
            invoiceId = ((Number) inv.get("id")).longValue();
            String invStatus = String.valueOf(inv.get("status"));
            finalTotal = toBigDecimal(inv.get("total_amount"));
            if ("PAID".equals(invStatus)) {
                return getInvoiceByOrderId(request.orderId());
            }
            jdbcTemplate.update(
                    "UPDATE invoices SET status = 'PAID', cashier_user_id = ? WHERE id = ?",
                    request.cashierUserId(), invoiceId);
        } else {
            BigDecimal discount = request.discountAmount() == null ? BigDecimal.ZERO : request.discountAmount().max(BigDecimal.ZERO);
            BigDecimal vatRate = request.vatRate() == null ? BigDecimal.ZERO : request.vatRate().max(BigDecimal.ZERO);
            BigDecimal taxable = subtotal.subtract(discount).max(BigDecimal.ZERO);
            BigDecimal vatAmount = taxable.multiply(vatRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            finalTotal = taxable.add(vatAmount);

            String invoiceNumber = generateInvoiceNumber();
            KeyHolder kh = new GeneratedKeyHolder();
            final BigDecimal finalVatAmount = vatAmount;
            final BigDecimal finalDiscount = discount;
            final BigDecimal finalVatRate = vatRate;
            final BigDecimal finalTotalCopy = finalTotal;
            jdbcTemplate.update(con -> {
                PreparedStatement ps = con.prepareStatement(
                        "INSERT INTO invoices (invoice_number, order_id, subtotal, vat_rate, vat_amount, discount_amount, total_amount, status, cashier_user_id, issued_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'PAID', ?, NOW(3), NOW(3))",
                        Statement.RETURN_GENERATED_KEYS);
                ps.setString(1, invoiceNumber);
                ps.setLong(2, request.orderId());
                ps.setBigDecimal(3, subtotal);
                ps.setBigDecimal(4, finalVatRate);
                ps.setBigDecimal(5, finalVatAmount);
                ps.setBigDecimal(6, finalDiscount);
                ps.setBigDecimal(7, finalTotalCopy);
                if (request.cashierUserId() != null) {
                    ps.setLong(8, request.cashierUserId());
                } else {
                    ps.setNull(8, java.sql.Types.BIGINT);
                }
                return ps;
            }, kh);
            invoiceId = Objects.requireNonNull(kh.getKey()).longValue();

            // Copy order_items to invoice_items
            List<Map<String, Object>> items = jdbcTemplate.queryForList(
                    "SELECT product_name, quantity, unit_price, total_price FROM order_items WHERE order_id = ?",
                    request.orderId());
            for (Map<String, Object> item : items) {
                jdbcTemplate.update(
                        "INSERT INTO invoice_items (invoice_id, product_name, quantity, unit_price, total_price, created_at) VALUES (?, ?, ?, ?, ?, NOW(3))",
                        invoiceId,
                        item.get("product_name"),
                        item.get("quantity"),
                        item.get("unit_price"),
                        item.get("total_price"));
            }
        }

        // Insert payment record
        String txRef = "PAY-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String idempotencyKey = "ORD-" + request.orderId() + "-INV-" + invoiceId + "-" + System.currentTimeMillis();
        jdbcTemplate.update(
                "INSERT INTO payments (invoice_id, payment_method, amount, status, transaction_ref, idempotency_key, paid_at, created_at) VALUES (?, ?, ?, 'SUCCESS', ?, ?, NOW(3), NOW(3))",
                invoiceId, method, finalTotal.max(BigDecimal.ONE), txRef, idempotencyKey);

        // Complete order & items
        jdbcTemplate.update("UPDATE orders SET status = 'COMPLETED', total_amount = ?, updated_at = NOW(3) WHERE id = ?", finalTotal, request.orderId());
        jdbcTemplate.update("UPDATE order_items SET preparation_status = 'SERVED', updated_at = NOW(3) WHERE order_id = ? AND preparation_status <> 'CANCELLED'", request.orderId());

        if (!"COMPLETED".equals(prevOrderStatus)) {
            jdbcTemplate.update(
                    "INSERT INTO order_status_history (order_id, previous_status, new_status, changed_by_user_id, note, changed_at) VALUES (?, ?, 'COMPLETED', ?, ?, NOW(3))",
                    request.orderId(),
                    prevOrderStatus,
                    request.cashierUserId(),
                    request.note() != null && !request.note().isBlank() ? request.note().trim() : "Đã thanh toán (" + method + ") và hoàn tất đơn hàng");
        }

        // Free dining table if no other active orders remain
        Integer activeCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM orders WHERE table_id = ? AND status IN ('PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'SERVED')",
                Integer.class, tableId);
        if (activeCount != null && activeCount == 0) {
            jdbcTemplate.update("UPDATE dining_tables SET status = 'AVAILABLE', updated_at = NOW(3) WHERE id = ?", tableId);
        }

        return getInvoiceByOrderId(request.orderId());
    }

    private InvoiceDto mapInvoiceRow(Map<String, Object> row) {
        Long invoiceId = ((Number) row.get("id")).longValue();
        List<InvoiceItemDto> items = jdbcTemplate.query(
                "SELECT id, product_name, quantity, unit_price, total_price FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC",
                (rs, idx) -> new InvoiceItemDto(
                        rs.getLong("id"),
                        rs.getString("product_name"),
                        rs.getInt("quantity"),
                        rs.getBigDecimal("unit_price"),
                        rs.getBigDecimal("total_price")),
                invoiceId);
        List<PaymentDto> payments = jdbcTemplate.query(
                "SELECT id, invoice_id, payment_method, amount, status, transaction_ref, paid_at FROM payments WHERE invoice_id = ? ORDER BY id DESC",
                (rs, idx) -> new PaymentDto(
                        rs.getLong("id"),
                        rs.getLong("invoice_id"),
                        rs.getString("payment_method"),
                        rs.getBigDecimal("amount"),
                        rs.getString("status"),
                        rs.getString("transaction_ref"),
                        toLocalDateTime(rs.getTimestamp("paid_at"))),
                invoiceId);

        Object cashierObj = row.get("cashier_user_id");
        return new InvoiceDto(
                invoiceId,
                String.valueOf(row.get("invoice_number")),
                ((Number) row.get("order_id")).longValue(),
                String.valueOf(row.get("order_code")),
                row.get("table_name") != null ? String.valueOf(row.get("table_name")) : "N/A",
                toBigDecimal(row.get("subtotal")),
                toBigDecimal(row.get("vat_rate")),
                toBigDecimal(row.get("vat_amount")),
                toBigDecimal(row.get("discount_amount")),
                toBigDecimal(row.get("total_amount")),
                String.valueOf(row.get("status")),
                cashierObj != null ? ((Number) cashierObj).longValue() : null,
                toLocalDateTime(row.get("issued_at")),
                items,
                payments
        );
    }

    private String generateInvoiceNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        return "INV-" + datePart + "-" + (int) (Math.random() * 9000 + 1000);
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) return BigDecimal.ZERO;
        if (val instanceof BigDecimal bd) return bd;
        return new BigDecimal(val.toString());
    }

    private LocalDateTime toLocalDateTime(Object val) {
        if (val == null) return null;
        if (val instanceof LocalDateTime ldt) return ldt;
        if (val instanceof Timestamp ts) return ts.toLocalDateTime();
        return null;
    }
}
