// File: CategoryRepository.java
// Chức năng: Truy vấn danh mục và hỗ trợ tìm kiếm phân trang.
package com.caffefood.menu.repository;

import com.caffefood.menu.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByNameIgnoreCase(String name);
    Page<Category> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
