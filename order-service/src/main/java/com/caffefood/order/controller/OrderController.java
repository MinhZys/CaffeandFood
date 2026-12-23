package com.caffefood.order.controller;

import com.caffefood.order.dto.OrderDtos.*;
import com.caffefood.order.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "service", "order-service",
                "status", "UP"
        ));
    }

    @GetMapping
    public ResponseEntity<List<OrderDto>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(orderService.listOrders(status, userId));
    }

    @GetMapping("/kitchen")
    public ResponseEntity<List<OrderDto>> getKitchenOrders() {
        return ResponseEntity.ok(orderService.getKitchenOrders());
    }

    @GetMapping("/tables")
    public ResponseEntity<List<TableDto>> listTablesAlias() {
        return ResponseEntity.ok(orderService.listTables());
    }

    @GetMapping("/tables/{token}")
    public ResponseEntity<TableDto> getTableByTokenAlias(@PathVariable String token) {
        return ResponseEntity.ok(orderService.getTableByToken(token));
    }

    @GetMapping("/{codeOrId}")
    public ResponseEntity<OrderDto> getOrder(@PathVariable String codeOrId) {
        return ResponseEntity.ok(orderService.getOrderByCodeOrId(codeOrId));
    }

    @PostMapping
    public ResponseEntity<OrderDto> createOrder(@RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @PatchMapping("/{codeOrId}/status")
    public ResponseEntity<OrderDto> updateStatus(
            @PathVariable String codeOrId,
            @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(codeOrId, request));
    }

    @PatchMapping("/{orderId}/items/{itemId}/status")
    public ResponseEntity<OrderDto> updateItemStatus(
            @PathVariable Long orderId,
            @PathVariable Long itemId,
            @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderItemStatus(orderId, itemId, request));
    }
}
