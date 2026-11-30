package com.caffefood.report.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
            "service", "report-service",
            "status", "UP"
        ));
    }

    // TODO: Implement revenue reports, order stats, top-selling items, payment method stats
    // Note: Report service fetches data from other services via REST API,
    // it does NOT directly access other services' databases.
}
