// File: CategoryDto.java
// Chức năng: DTO trả danh mục, tránh trả trực tiếp Entity.
package com.caffefood.menu.dto;

public record CategoryDto(
        Long id,
        String name,
        String slug,
        String description,
        int displayOrder,
        boolean active,
        long itemCount
) {}
