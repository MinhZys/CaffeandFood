package com.caffefood.payment.controller;

import com.caffefood.payment.dto.PaymentDtos.InvoiceDto;
import com.caffefood.payment.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final PaymentService paymentService;

    public InvoiceController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping
    public ResponseEntity<List<InvoiceDto>> listInvoices() {
        return ResponseEntity.ok(paymentService.listInvoices());
    }

    @GetMapping("/by-order/{orderId}")
    public ResponseEntity<InvoiceDto> getByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getInvoiceByOrderId(orderId));
    }
}
