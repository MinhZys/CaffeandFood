package com.caffefood.payment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PaymentDtos {

    public record ProcessPaymentRequest(
        Long orderId,
        String paymentMethod,
        BigDecimal discountAmount,
        BigDecimal vatRate,
        Long cashierUserId,
        String note
    ) {}

    public record InvoiceItemDto(
        Long id,
        String productName,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice
    ) {}

    public record PaymentDto(
        Long id,
        Long invoiceId,
        String paymentMethod,
        BigDecimal amount,
        String status,
        String transactionRef,
        LocalDateTime paidAt
    ) {}

    public record InvoiceDto(
        Long id,
        String invoiceNumber,
        Long orderId,
        String orderCode,
        String tableName,
        BigDecimal subtotal,
        BigDecimal vatRate,
        BigDecimal vatAmount,
        BigDecimal discountAmount,
        BigDecimal totalAmount,
        String status,
        Long cashierUserId,
        LocalDateTime issuedAt,
        List<InvoiceItemDto> items,
        List<PaymentDto> payments
    ) {}
}
