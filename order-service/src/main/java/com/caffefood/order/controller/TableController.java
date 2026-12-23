package com.caffefood.order.controller;

import com.caffefood.order.dto.OrderDtos.SaveTableRequest;
import com.caffefood.order.dto.OrderDtos.TableDto;
import com.caffefood.order.dto.OrderDtos.UpdateQrRequest;
import com.caffefood.order.dto.OrderDtos.UpdateStatusRequest;
import com.caffefood.order.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tables")
public class TableController {

    private final OrderService orderService;

    public TableController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<List<TableDto>> listTables() {
        return ResponseEntity.ok(orderService.listTables());
    }

    @GetMapping("/{token}")
    public ResponseEntity<TableDto> getTableByToken(@PathVariable String token) {
        return ResponseEntity.ok(orderService.getTableByToken(token));
    }

    @PostMapping
    public ResponseEntity<TableDto> createTable(@RequestBody SaveTableRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createTable(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TableDto> updateTable(
            @PathVariable Long id,
            @RequestBody SaveTableRequest request) {
        return ResponseEntity.ok(orderService.updateTable(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTable(@PathVariable Long id) {
        orderService.deleteTable(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa bàn thành công"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TableDto> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(orderService.updateTableStatus(id, request.status()));
    }

    @PostMapping("/{id}/qr/regenerate")
    public ResponseEntity<TableDto> regenerateQr(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.regenerateQrToken(id));
    }

    @PutMapping("/{id}/qr")
    public ResponseEntity<TableDto> updateQr(
            @PathVariable Long id,
            @RequestBody UpdateQrRequest request) {
        return ResponseEntity.ok(orderService.updateQrToken(id, request.qrToken()));
    }

    @DeleteMapping("/{id}/qr")
    public ResponseEntity<TableDto> deleteQr(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.deleteQrToken(id));
    }
}
