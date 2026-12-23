package com.caffefood.order.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDtos {

    public record CreateOrderItemOptionRequest(
        String groupName,
        String optionName,
        BigDecimal priceDelta
    ) {}

    public record CreateOrderItemRequest(
        Long productId,
        String productName,
        Integer quantity,
        BigDecimal unitPrice,
        String note,
        List<CreateOrderItemOptionRequest> options
    ) {}

    public record CreateOrderRequest(
        Long tableId,
        String tableToken,
        Long createdByUserId,
        String note,
        List<CreateOrderItemRequest> items
    ) {}

    public record UpdateStatusRequest(
        String status,
        Long changedByUserId,
        String note
    ) {}

    public record SaveTableRequest(
        String tableNumber,
        String name,
        Integer floor,
        Integer capacity,
        String status
    ) {}

    public record UpdateQrRequest(
        String qrToken
    ) {}

    public record OrderItemOptionDto(
        Long id,
        String groupName,
        String optionName,
        BigDecimal priceDelta
    ) {}

    public record OrderItemDto(
        Long id,
        Long menuItemId,
        String name,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        String preparationStatus,
        String note,
        String sizeName,
        List<String> toppings,
        List<OrderItemOptionDto> options
    ) {}

    public record OrderStatusHistoryDto(
        Long id,
        String previousStatus,
        String newStatus,
        Long changedByUserId,
        String note,
        LocalDateTime changedAt
    ) {}

    public record OrderDto(
        Long id,
        String orderCode,
        Long tableId,
        String tableNumber,
        String tableName,
        Integer floor,
        Long createdByUserId,
        String status,
        String paymentStatus,
        BigDecimal subtotal,
        BigDecimal discount,
        BigDecimal totalAmount,
        String note,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<OrderItemDto> items,
        List<OrderStatusHistoryDto> history
    ) {}

    public record TableDto(
        Long id,
        String tableNumber,
        String name,
        Integer floor,
        Integer capacity,
        String status,
        String qrToken,
        Long currentOrderId,
        String currentOrderCode,
        String currentOrderStatus,
        BigDecimal currentOrderTotal,
        LocalDateTime occupiedAt
    ) {}
}
