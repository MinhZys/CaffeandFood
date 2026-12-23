package com.caffefood.auth.controller;

import com.caffefood.auth.dto.LoginRequest;
import com.caffefood.auth.dto.LoginResponse;
import com.caffefood.auth.dto.RegisterRequest;
import com.caffefood.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import com.caffefood.auth.dto.UserDto;
import com.caffefood.auth.dto.UserRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
            "service", "auth-service",
            "status", "UP"
       ));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        return ResponseEntity.ok(authService.getCurrentUser(authHeader));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        // JWT stateless: frontend is responsible for deleting the access token.
        return ResponseEntity.ok(Map.of("message", "Đăng xuất thành công"));
    }

    // API: Tìm kiếm và phân trang tài khoản người dùng.
    @GetMapping("/users")
    public Page<UserDto> getUsers(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "id") Pageable pageable) {
        return authService.getUsers(keyword, pageable);
    }

    // API: Tạo tài khoản nhân viên mới.
    @PostMapping("/users")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserRequest request) {
        return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED)
                .body(authService.createUser(request));
    }

    // API: Cập nhật thông tin và vai trò tài khoản.
    @PutMapping("/users/{id}")
    public ResponseEntity<UserDto> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserRequest request) {
        return ResponseEntity.ok(authService.updateUser(id, request));
    }

    // API: Khóa hoặc mở khóa tài khoản bằng trạng thái isActive.
    @PatchMapping("/users/{id}/active")
    public ResponseEntity<UserDto> setUserActive(
            @PathVariable Long id,
            @RequestParam boolean active) {
        return ResponseEntity.ok(authService.setActive(id, active));
    }
}
