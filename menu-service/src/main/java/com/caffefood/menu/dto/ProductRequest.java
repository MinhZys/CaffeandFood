// File: ProductRequest.java
// Chức năng: DTO nhận dữ liệu tạo hoặc cập nhật sản phẩm.
package com.caffefood.menu.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductRequest(
        @NotNull(message = "Danh mục không được để trống")
        Long categoryId,
        @NotBlank(message = "Mã món không được để trống")
        @Size(max = 50)
        String code,
        @NotBlank(message = "Tên món không được để trống")
        @Size(max = 200)
        String name,
        @Size(max = 5000)
        String description,
        @NotNull(message = "Giá bán không được để trống")
        @DecimalMin(value = "0.0", inclusive = true, message = "Giá bán không được âm")
        BigDecimal price,
        @DecimalMin(value = "0.0", inclusive = true, message = "Giá vốn không được âm")
        BigDecimal costPrice,
        boolean available,
        boolean popular,
        boolean isNew,
        @Min(value = 0, message = "Thời gian chuẩn bị không được âm")
        int preparationTimeMinutes,
        int displayOrder,
        @Size(max = 500)
        String imageUrl
) {}
