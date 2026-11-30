// File: ProductDto.java
// Chức năng: DTO trả thông tin sản phẩm cho Frontend.
package com.caffefood.menu.dto;

import java.math.BigDecimal;

public record ProductDto(
        Long id,
        Long categoryId,
        String categoryName,
        String code,
        String name,
        String slug,
        String description,
        BigDecimal price,
        BigDecimal costPrice,
        boolean available,
        boolean popular,
        boolean isNew,
        int preparationTimeMinutes,
        int displayOrder,
        String imageUrl
) {}
