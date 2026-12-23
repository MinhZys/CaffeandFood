package com.caffefood.payment.controller;

import com.caffefood.payment.dto.PaymentDtos.InvoiceDto;
import com.caffefood.payment.dto.PaymentDtos.ProcessPaymentRequest;
import com.caffefood.payment.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "service", "payment-service",
                "status", "UP"
        ));
    }

    @GetMapping("/invoices")
    public ResponseEntity<List<InvoiceDto>> listInvoices() {
        return ResponseEntity.ok(paymentService.listInvoices());
    }

    @GetMapping("/invoices/by-order/{orderId}")
    public ResponseEntity<InvoiceDto> getByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getInvoiceByOrderId(orderId));
    }

    @PostMapping("/process")
    public ResponseEntity<InvoiceDto> process(@RequestBody ProcessPaymentRequest request) {
        return ResponseEntity.ok(paymentService.processPayment(request));
    }
}
