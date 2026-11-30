package com.caffefood.inventory.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
            "service", "inventory-service",
            "status", "UP"
        ));
    }

    // TODO: Implement ingredient CRUD, stock management, recipe definitions
}
