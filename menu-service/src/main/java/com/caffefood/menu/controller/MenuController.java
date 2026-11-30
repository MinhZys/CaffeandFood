package com.caffefood.menu.controller;

import com.caffefood.menu.dto.CategoryRequest;
import com.caffefood.menu.dto.CategoryDto;
import com.caffefood.menu.dto.ProductRequest;
import com.caffefood.menu.dto.ProductDto;
import com.caffefood.menu.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/menu")
public class MenuController {
    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
            "service", "menu-service",
            "status", "UP"
        ));
    }

    // API: CRUD danh mục và tìm kiếm phân trang.
    @GetMapping("/categories")
    public Page<CategoryDto> getCategories(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "displayOrder") Pageable pageable) {
        return menuService.getCategories(keyword, pageable);
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.saveCategory(null, request));
    }

    @PutMapping("/categories/{id}")
    public CategoryDto updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return menuService.saveCategory(id, request);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        menuService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // API: Tìm kiếm, lọc, xem chi tiết, tạo và cập nhật sản phẩm.
    @GetMapping("/items")
    public Page<ProductDto> getProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean available,
            @PageableDefault(size = 10, sort = "displayOrder") Pageable pageable) {
        return menuService.getProducts(keyword, categoryId, available, pageable);
    }

    @GetMapping("/items/{id}")
    public ProductDto getProduct(@PathVariable Long id) {
        return menuService.getProduct(id);
    }

    @PostMapping("/items")
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.saveProduct(null, request));
    }

    @PutMapping("/items/{id}")
    public ProductDto updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return menuService.saveProduct(id, request);
    }

    // API: Ngừng kinh doanh dùng soft-deactivation thay vì xóa lịch sử đơn hàng.
    @DeleteMapping("/items/{id}")
    public ResponseEntity<Void> discontinueProduct(@PathVariable Long id) {
        menuService.discontinueProduct(id);
        return ResponseEntity.noContent().build();
    }
}
