package com.caffefood.order.service;

import com.caffefood.order.dto.OrderDtos.*;
import com.caffefood.order.entity.*;
import com.caffefood.order.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class OrderService {

    private static final List<String> ACTIVE_STATUSES = List.of("PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED");
    private static final List<String> KITCHEN_STATUSES = List.of("CONFIRMED", "PREPARING", "READY");
    private static final Set<String> VALID_ORDER_STATUSES = Set.of(
            "PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED", "COMPLETED", "CANCELLED");
    private static final Set<String> VALID_ITEM_STATUSES = Set.of(
            "PENDING", "PREPARING", "READY", "SERVED", "CANCELLED");
    private static final Set<String> VALID_TABLE_STATUSES = Set.of(
            "AVAILABLE", "OCCUPIED", "RESERVED", "OUT_OF_SERVICE");

    private final OrderRepository orderRepository;
    private final DiningTableRepository tableRepository;
    private final TableQrTokenRepository qrTokenRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final JdbcTemplate jdbcTemplate;

    public OrderService(
            OrderRepository orderRepository,
            DiningTableRepository tableRepository,
            TableQrTokenRepository qrTokenRepository,
            OrderStatusHistoryRepository historyRepository,
            JdbcTemplate jdbcTemplate) {
        this.orderRepository = orderRepository;
        this.tableRepository = tableRepository;
        this.qrTokenRepository = qrTokenRepository;
        this.historyRepository = historyRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<OrderDto> listOrders(String statusFilter, Long userId) {
        List<Order> orders;
        if (userId != null) {
            orders = orderRepository.findByCreatedByUserIdOrderByCreatedAtDesc(userId);
        } else if (statusFilter != null && !statusFilter.isBlank()) {
            List<String> statuses = Arrays.stream(statusFilter.split(","))
                    .map(s -> s.trim().toUpperCase())
                    .filter(VALID_ORDER_STATUSES::contains)
                    .toList();
            orders = statuses.isEmpty()
                    ? orderRepository.findAllByOrderByCreatedAtDesc()
                    : orderRepository.findByStatusInOrderByCreatedAtDesc(statuses);
        } else {
            orders = orderRepository.findAllByOrderByCreatedAtDesc();
        }
        return orders.stream().map(this::toOrderDto).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getKitchenOrders() {
        return orderRepository.findByStatusInOrderByCreatedAtAsc(KITCHEN_STATUSES)
                .stream()
                .map(this::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderByCodeOrId(String codeOrId) {
        Order order = resolveOrder(codeOrId);
        return toOrderDto(order);
    }

    @Transactional
    public OrderDto createOrder(CreateOrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn hàng phải có ít nhất 1 món");
        }

        DiningTable table = resolveTableForOrder(request.tableId(), request.tableToken());

        Order order = new Order();
        order.setOrderCode(generateOrderCode());
        order.setTableId(table.getId());
        order.setCreatedByUserId(request.createdByUserId());
        order.setStatus("PENDING");
        order.setNote(request.note() != null ? request.note().trim() : null);

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CreateOrderItemRequest itemReq : request.items()) {
            if (itemReq.productId() == null || itemReq.productName() == null || itemReq.productName().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thông tin món ăn không hợp lệ");
            }
            int qty = itemReq.quantity() == null ? 1 : itemReq.quantity();
            if (qty <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng món phải lớn hơn 0");
            }
            BigDecimal unitPrice = itemReq.unitPrice() == null ? BigDecimal.ZERO : itemReq.unitPrice();
            if (unitPrice.compareTo(BigDecimal.ZERO) < 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Đơn giá không hợp lệ");
            }
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty));

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProductId(itemReq.productId());
            item.setProductName(itemReq.productName().trim());
            item.setQuantity(qty);
            item.setUnitPrice(unitPrice);
            item.setTotalPrice(lineTotal);
            item.setPreparationStatus("PENDING");
            item.setNote(itemReq.note() != null ? itemReq.note().trim() : null);

            if (itemReq.options() != null) {
                for (CreateOrderItemOptionRequest optReq : itemReq.options()) {
                    if (optReq.optionName() == null || optReq.optionName().isBlank()) continue;
                    OrderItemOption opt = new OrderItemOption();
                    opt.setOrderItem(item);
                    opt.setGroupName(optReq.groupName() == null || optReq.groupName().isBlank() ? "Tùy chọn" : optReq.groupName().trim());
                    opt.setOptionName(optReq.optionName().trim());
                    opt.setPriceDelta(optReq.priceDelta() == null ? BigDecimal.ZERO : optReq.priceDelta());
                    item.getOptions().add(opt);
                }
            }

            order.getItems().add(item);
            subtotal = subtotal.add(lineTotal);
        }

        order.setSubtotal(subtotal);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setTotalAmount(subtotal);

        Order saved = orderRepository.save(order);

        // Mark table as OCCUPIED
        table.setStatus("OCCUPIED");
        tableRepository.save(table);

        // Log initial history
        recordHistory(saved.getId(), null, "PENDING", request.createdByUserId(), "Khách hàng tạo đơn hàng mới");

        return toOrderDto(saved);
    }

    @Transactional
    public OrderDto updateOrderStatus(String codeOrId, UpdateStatusRequest request) {
        Order order = resolveOrder(codeOrId);
        String newStatus = request.status() == null ? "" : request.status().trim().toUpperCase();
        if (!VALID_ORDER_STATUSES.contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái đơn hàng không hợp lệ: " + newStatus);
        }

        String previousStatus = order.getStatus();
        if (previousStatus.equals(newStatus)) {
            return toOrderDto(order);
        }

        order.setStatus(newStatus);

        // Synchronize item preparation statuses for bulk workflow transitions
        for (OrderItem item : order.getItems()) {
            if ("CANCELLED".equals(item.getPreparationStatus())) continue;
            switch (newStatus) {
                case "PREPARING" -> {
                    if ("PENDING".equals(item.getPreparationStatus())) {
                        item.setPreparationStatus("PREPARING");
                    }
                }
                case "READY" -> {
                    if ("PENDING".equals(item.getPreparationStatus()) || "PREPARING".equals(item.getPreparationStatus())) {
                        item.setPreparationStatus("READY");
                    }
                }
                case "SERVED", "COMPLETED" -> item.setPreparationStatus("SERVED");
                case "CANCELLED" -> item.setPreparationStatus("CANCELLED");
                default -> { }
            }
        }

        Order saved = orderRepository.save(order);
        recordHistory(saved.getId(), previousStatus, newStatus, request.changedByUserId(),
                request.note() != null && !request.note().isBlank() ? request.note().trim() : defaultStatusNote(newStatus));

        // Free table if no remaining active orders
        if ("COMPLETED".equals(newStatus) || "CANCELLED".equals(newStatus)) {
            releaseTableIfIdle(saved.getTableId());
        } else {
            tableRepository.findById(saved.getTableId()).ifPresent(t -> {
                if (!"OCCUPIED".equals(t.getStatus())) {
                    t.setStatus("OCCUPIED");
                    tableRepository.save(t);
                }
            });
        }

        return toOrderDto(saved);
    }

    @Transactional
    public OrderDto updateOrderItemStatus(Long orderId, Long itemId, UpdateStatusRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));

        String newItemStatus = request.status() == null ? "" : request.status().trim().toUpperCase();
        if (!VALID_ITEM_STATUSES.contains(newItemStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái món không hợp lệ: " + newItemStatus);
        }

        OrderItem target = order.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy món trong đơn hàng"));

        target.setPreparationStatus(newItemStatus);

        // Auto-promote parent order status based on all non-cancelled items
        List<OrderItem> activeItems = order.getItems().stream()
                .filter(i -> !"CANCELLED".equals(i.getPreparationStatus()))
                .toList();

        String prevOrderStatus = order.getStatus();
        if (!activeItems.isEmpty() && !List.of("COMPLETED", "CANCELLED").contains(prevOrderStatus)) {
            boolean allServed = activeItems.stream().allMatch(i -> "SERVED".equals(i.getPreparationStatus()));
            boolean allReadyOrServed = activeItems.stream().allMatch(i -> List.of("READY", "SERVED").contains(i.getPreparationStatus()));
            boolean anyPreparingOrBetter = activeItems.stream().anyMatch(i -> List.of("PREPARING", "READY", "SERVED").contains(i.getPreparationStatus()));

            String nextOrderStatus = prevOrderStatus;
            if (allServed) {
                nextOrderStatus = "SERVED";
            } else if (allReadyOrServed) {
                nextOrderStatus = "READY";
            } else if (anyPreparingOrBetter && List.of("PENDING", "CONFIRMED").contains(prevOrderStatus)) {
                nextOrderStatus = "PREPARING";
            }

            if (!nextOrderStatus.equals(prevOrderStatus)) {
                order.setStatus(nextOrderStatus);
                recordHistory(order.getId(), prevOrderStatus, nextOrderStatus, request.changedByUserId(), defaultStatusNote(nextOrderStatus));
            }
        }

        Order saved = orderRepository.save(order);
        return toOrderDto(saved);
    }

    @Transactional(readOnly = true)
    public List<TableDto> listTables() {
        List<DiningTable> tables = tableRepository.findByActiveTrueOrderByFloorAscTableNumberAsc();
        return tables.stream().map(this::toTableDto).toList();
    }

    @Transactional(readOnly = true)
    public TableDto getTableByToken(String token) {
        TableQrToken qr = qrTokenRepository.findByQrTokenAndIsActiveTrue(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn từ mã QR"));
        DiningTable table = tableRepository.findById(qr.getTableId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        return toTableDto(table);
    }

    @Transactional
    public TableDto updateTableStatus(Long id, String status) {
        String normalized = status == null ? "" : status.trim().toUpperCase();
        if (!VALID_TABLE_STATUSES.contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái bàn không hợp lệ: " + normalized);
        }
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        table.setStatus(normalized);
        return toTableDto(tableRepository.save(table));
    }

    @Transactional
    public TableDto createTable(SaveTableRequest request) {
        if (request.tableNumber() == null || request.tableNumber().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã bàn không được để trống");
        }
        if (request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên bàn không được để trống");
        }
        String tableNumber = request.tableNumber().trim().toUpperCase();
        Optional<DiningTable> existing = tableRepository.findByTableNumber(tableNumber);
        if (existing.isPresent() && Boolean.TRUE.equals(existing.get().getActive())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã bàn " + tableNumber + " đã tồn tại");
        }

        DiningTable table = existing.orElseGet(DiningTable::new);
        table.setTableNumber(tableNumber);
        table.setName(request.name().trim());
        table.setFloor(request.floor() != null && request.floor() > 0 ? request.floor() : 1);
        table.setCapacity(request.capacity() != null && request.capacity() > 0 ? request.capacity() : 4);
        table.setStatus(request.status() != null && VALID_TABLE_STATUSES.contains(request.status().toUpperCase())
                ? request.status().toUpperCase() : "AVAILABLE");
        table.setActive(true);
        DiningTable saved = tableRepository.save(table);

        // Auto-create active QR token if none exists
        if (qrTokenRepository.findFirstByTableIdAndIsActiveTrue(saved.getId()).isEmpty()) {
            createActiveQrToken(saved, null);
        }
        return toTableDto(saved);
    }

    @Transactional
    public TableDto updateTable(Long id, SaveTableRequest request) {
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        if (request.tableNumber() != null && !request.tableNumber().isBlank()) {
            String newNum = request.tableNumber().trim().toUpperCase();
            if (!newNum.equalsIgnoreCase(table.getTableNumber())) {
                tableRepository.findByTableNumber(newNum).ifPresent(other -> {
                    if (!other.getId().equals(id) && Boolean.TRUE.equals(other.getActive())) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã bàn " + newNum + " đã tồn tại");
                    }
                });
                table.setTableNumber(newNum);
            }
        }
        if (request.name() != null && !request.name().isBlank()) {
            table.setName(request.name().trim());
        }
        if (request.floor() != null && request.floor() > 0) {
            table.setFloor(request.floor());
        }
        if (request.capacity() != null && request.capacity() > 0) {
            table.setCapacity(request.capacity());
        }
        if (request.status() != null && VALID_TABLE_STATUSES.contains(request.status().toUpperCase())) {
            table.setStatus(request.status().toUpperCase());
        }
        return toTableDto(tableRepository.save(table));
    }

    @Transactional
    public void deleteTable(Long id) {
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        boolean hasActiveOrder = orderRepository.existsByTableIdAndStatusIn(id, ACTIVE_STATUSES);
        if (hasActiveOrder) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa bàn đang có đơn hàng phục vụ");
        }
        table.setActive(false);
        tableRepository.save(table);
        deactivateTableQrTokens(id);
    }

    @Transactional
    public TableDto regenerateQrToken(Long tableId) {
        DiningTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        deactivateTableQrTokens(tableId);
        createActiveQrToken(table, null);
        return toTableDto(table);
    }

    @Transactional
    public TableDto updateQrToken(Long tableId, String customToken) {
        DiningTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        if (customToken == null || customToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã QR không được để trống");
        }
        String sanitized = customToken.trim().toLowerCase().replaceAll("[^a-z0-9\\-_]", "-");
        if (sanitized.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã QR phải có ít nhất 3 ký tự hợp lệ");
        }
        Optional<TableQrToken> existing = qrTokenRepository.findByQrToken(sanitized);
        if (existing.isPresent() && !existing.get().getTableId().equals(tableId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã QR '" + sanitized + "' đã được sử dụng cho bàn khác");
        }
        deactivateTableQrTokens(tableId);
        if (existing.isPresent()) {
            TableQrToken qr = existing.get();
            qr.setIsActive(true);
            qrTokenRepository.save(qr);
        } else {
            createActiveQrToken(table, sanitized);
        }
        return toTableDto(table);
    }

    @Transactional
    public TableDto deleteQrToken(Long tableId) {
        DiningTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        deactivateTableQrTokens(tableId);
        return toTableDto(table);
    }

    private void deactivateTableQrTokens(Long tableId) {
        List<TableQrToken> activeTokens = qrTokenRepository.findByTableIdAndIsActiveTrue(tableId);
        for (TableQrToken qr : activeTokens) {
            qr.setIsActive(false);
            qrTokenRepository.save(qr);
        }
    }

    private TableQrToken createActiveQrToken(DiningTable table, String customToken) {
        String token = customToken;
        if (token == null || token.isBlank()) {
            String slug = table.getTableNumber().toLowerCase().replaceAll("[^a-z0-9]", "");
            String rand = UUID.randomUUID().toString().substring(0, 6);
            token = "table-" + slug + "-" + rand;
            while (qrTokenRepository.findByQrToken(token).isPresent()) {
                token = "table-" + slug + "-" + UUID.randomUUID().toString().substring(0, 8);
            }
        }
        TableQrToken qr = new TableQrToken();
        qr.setTableId(table.getId());
        qr.setQrToken(token);
        qr.setIsActive(true);
        return qrTokenRepository.save(qr);
    }

    private void releaseTableIfIdle(Long tableId) {
        boolean hasActive = orderRepository.existsByTableIdAndStatusIn(tableId, ACTIVE_STATUSES);
        if (!hasActive) {
            tableRepository.findById(tableId).ifPresent(t -> {
                t.setStatus("AVAILABLE");
                tableRepository.save(t);
            });
        }
    }

    private Order resolveOrder(String codeOrId) {
        if (codeOrId != null && codeOrId.matches("\\d+")) {
            return orderRepository.findById(Long.parseLong(codeOrId))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng"));
        }
        return orderRepository.findByOrderCode(codeOrId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đơn hàng: " + codeOrId));
    }

    private DiningTable resolveTableForOrder(Long tableId, String tableToken) {
        if (tableId != null) {
            return tableRepository.findById(tableId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        }
        if (tableToken != null && !tableToken.isBlank()) {
            TableQrToken qr = qrTokenRepository.findByQrTokenAndIsActiveTrue(tableToken.trim())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Mã QR bàn không hợp lệ"));
            return tableRepository.findById(qr.getTableId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bàn"));
        }
        return tableRepository.findByActiveTrueOrderByFloorAscTableNumberAsc().stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chưa có bàn ăn nào hoạt động trong hệ thống"));
    }

    private void recordHistory(Long orderId, String previousStatus, String newStatus, Long userId, String note) {
        OrderStatusHistory h = new OrderStatusHistory();
        h.setOrderId(orderId);
        h.setPreviousStatus(previousStatus);
        h.setNewStatus(newStatus);
        h.setChangedByUserId(userId);
        h.setNote(note);
        historyRepository.save(h);
    }

    private String generateOrderCode() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String suffix = String.valueOf((System.currentTimeMillis() % 9000) + 1000);
        String code = "ORD-" + datePart + "-" + suffix;
        while (orderRepository.findByOrderCode(code).isPresent()) {
            code = "ORD-" + datePart + "-" + (int) (Math.random() * 90000 + 10000);
        }
        return code;
    }

    private String getPaymentStatus(Long orderId) {
        try {
            List<String> statuses = jdbcTemplate.queryForList(
                    "SELECT status FROM invoices WHERE order_id = ? ORDER BY id DESC LIMIT 1",
                    String.class, orderId);
            return statuses.isEmpty() ? "UNPAID" : statuses.get(0);
        } catch (Exception ex) {
            return "UNPAID";
        }
    }

    private String defaultStatusNote(String status) {
        return switch (status) {
            case "PENDING" -> "Chờ nhân viên xác nhận";
            case "CONFIRMED" -> "Nhân viên đã tiếp nhận và chuyển vào bếp";
            case "PREPARING" -> "Bếp đang pha chế / chế biến";
            case "READY" -> "Món đã hoàn thành, chờ phục vụ bưng ra bàn";
            case "SERVED" -> "Nhân viên đã phục vụ tại bàn";
            case "COMPLETED" -> "Đã thanh toán và hoàn tất đơn hàng";
            case "CANCELLED" -> "Đơn hàng đã bị hủy";
            default -> "Cập nhật trạng thái";
        };
    }

    private OrderDto toOrderDto(Order order) {
        DiningTable table = tableRepository.findById(order.getTableId()).orElse(null);
        List<OrderItemDto> itemDtos = order.getItems().stream().map(item -> {
            List<OrderItemOptionDto> optDtos = item.getOptions().stream()
                    .map(opt -> new OrderItemOptionDto(opt.getId(), opt.getGroupName(), opt.getOptionName(), opt.getPriceDelta()))
                    .toList();
            String sizeName = item.getOptions().stream()
                    .filter(o -> o.getGroupName() != null && o.getGroupName().toLowerCase().contains("size"))
                    .map(OrderItemOption::getOptionName)
                    .findFirst()
                    .orElse(null);
            List<String> toppings = item.getOptions().stream()
                    .filter(o -> o.getGroupName() == null || !o.getGroupName().toLowerCase().contains("size"))
                    .map(OrderItemOption::getOptionName)
                    .toList();
            return new OrderItemDto(
                    item.getId(),
                    item.getProductId(),
                    item.getProductName(),
                    item.getQuantity(),
                    item.getUnitPrice(),
                    item.getTotalPrice(),
                    item.getPreparationStatus(),
                    item.getNote(),
                    sizeName,
                    toppings,
                    optDtos
            );
        }).toList();

        List<OrderStatusHistoryDto> historyDtos = historyRepository.findByOrderIdOrderByChangedAtAsc(order.getId()).stream()
                .map(h -> new OrderStatusHistoryDto(
                        h.getId(), h.getPreviousStatus(), h.getNewStatus(), h.getChangedByUserId(), h.getNote(), h.getChangedAt()))
                .toList();

        return new OrderDto(
                order.getId(),
                order.getOrderCode(),
                order.getTableId(),
                table != null ? table.getTableNumber() : "N/A",
                table != null ? table.getName() : "Bàn #" + order.getTableId(),
                table != null ? table.getFloor() : 1,
                order.getCreatedByUserId(),
                order.getStatus(),
                getPaymentStatus(order.getId()),
                order.getSubtotal(),
                order.getDiscountAmount(),
                order.getTotalAmount(),
                order.getNote(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                itemDtos,
                historyDtos
        );
    }

    private TableDto toTableDto(DiningTable table) {
        String qrToken = qrTokenRepository.findFirstByTableIdAndIsActiveTrue(table.getId())
                .map(TableQrToken::getQrToken)
                .orElse(null);
        List<Order> activeOrders = orderRepository.findByTableIdAndStatusInOrderByCreatedAtDesc(table.getId(), ACTIVE_STATUSES);
        Order latest = activeOrders.isEmpty() ? null : activeOrders.get(0);
        return new TableDto(
                table.getId(),
                table.getTableNumber(),
                table.getName(),
                table.getFloor(),
                table.getCapacity(),
                table.getStatus(),
                qrToken,
                latest != null ? latest.getId() : null,
                latest != null ? latest.getOrderCode() : null,
                latest != null ? latest.getStatus() : null,
                latest != null ? latest.getTotalAmount() : null,
                latest != null ? latest.getCreatedAt() : null
        );
    }
}
