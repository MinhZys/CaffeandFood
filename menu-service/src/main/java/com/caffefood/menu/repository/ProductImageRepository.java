// File: ProductImageRepository.java
// Chức năng: Truy vấn và lưu hình ảnh của từng sản phẩm.
package com.caffefood.menu.repository;

import com.caffefood.menu.entity.Product;
import com.caffefood.menu.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    Optional<ProductImage> findFirstByProductAndIsPrimaryTrueOrderByDisplayOrderAsc(Product product);
    void deleteByProduct(Product product);
}
