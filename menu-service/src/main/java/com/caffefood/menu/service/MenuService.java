// File: MenuService.java
// Chức năng: Xử lý nghiệp vụ danh mục và sản phẩm, tính toàn vẹn dữ liệu trước khi thay đổi.
package com.caffefood.menu.service;

import com.caffefood.menu.dto.*;
import com.caffefood.menu.entity.Category;
import com.caffefood.menu.entity.Product;
import com.caffefood.menu.entity.ProductImage;
import com.caffefood.menu.repository.CategoryRepository;
import com.caffefood.menu.repository.ProductImageRepository;
import com.caffefood.menu.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.Locale;

@Service
public class MenuService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    public MenuService(CategoryRepository categoryRepository,
                       ProductRepository productRepository,
                       ProductImageRepository productImageRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
    }

    // Phương thức: Tìm kiếm danh mục có phân trang.
    @Transactional(readOnly = true)
    public Page<CategoryDto> getCategories(String keyword, Pageable pageable) {
        Page<Category> page = (keyword == null || keyword.isBlank())
                ? categoryRepository.findAll(pageable)
                : categoryRepository.findByNameContainingIgnoreCase(keyword.trim(), pageable);
        return page.map(this::toCategoryDto);
    }

    // Phương thức: Thêm hoặc cập nhật danh mục.
    @Transactional
    public CategoryDto saveCategory(Long id, CategoryRequest request) {
        Category category = id == null
                ? new Category()
                : categoryRepository.findById(id).orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy danh mục"));
        if (categoryRepository.existsByNameIgnoreCase(request.name().trim())
                && (id == null || !category.getName().equalsIgnoreCase(request.name().trim()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tên danh mục đã tồn tại");
        }
        category.setName(request.name().trim());
        category.setSlug(createSlug(request.name()));
        category.setDescription(request.description());
        category.setDisplayOrder(request.displayOrder() == null ? 0 : request.displayOrder());
        category.setActive(request.active());
        return toCategoryDto(categoryRepository.save(category));
    }

    // Phương thức: Xóa danh mục chỉ khi không còn sản phẩm phụ thuộc.
    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy danh mục"));
        // Kiểm tra khóa ngoại trước khi xóa để tránh làm mất dữ liệu kinh doanh.
        if (productRepository.search(null, id, null, Pageable.unpaged()).getTotalElements() > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể xóa danh mục đang có sản phẩm phụ thuộc");
        }
        categoryRepository.delete(category);
    }

    // Phương thức: Tìm kiếm và lọc danh sách sản phẩm.
    @Transactional(readOnly = true)
    public Page<ProductDto> getProducts(String keyword, Long categoryId, Boolean available, Pageable pageable) {
        return productRepository.search(keyword, categoryId, available, pageable).map(this::toProductDto);
    }

    // Phương thức: Xem chi tiết sản phẩm.
    @Transactional(readOnly = true)
    public ProductDto getProduct(Long id) {
        Product product = productRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm"));
        return toProductDto(product);
    }

    // Phương thức: Tạo hoặc cập nhật sản phẩm và hình ảnh chính.
    @Transactional
    public ProductDto saveProduct(Long id, ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId()).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Danh mục không tồn tại"));
        Product product = id == null
                ? new Product()
                : productRepository.findById(id).orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm"));
        if (productRepository.existsByCodeIgnoreCase(request.code().trim())
                && (id == null || !product.getCode().equalsIgnoreCase(request.code().trim()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã sản phẩm đã tồn tại");
        }
        product.setCategory(category);
        product.setCode(request.code().trim());
        product.setName(request.name().trim());
        product.setSlug(createSlug(request.name()));
        product.setDescription(request.description());
        product.setBasePrice(request.price());
        product.setCostPrice(request.costPrice() == null ? java.math.BigDecimal.ZERO : request.costPrice());
        product.setAvailable(request.available());
        product.setPopular(request.popular());
        product.setNew(request.isNew());
        product.setPreparationTimeMinutes(request.preparationTimeMinutes());
        product.setDisplayOrder(request.displayOrder());
        product = productRepository.save(product);

        // Cập nhật hoặc thêm ảnh chính; không lưu Entity trực tiếp ra API.
        if (request.imageUrl() != null && !request.imageUrl().isBlank()) {
            productImageRepository.deleteByProduct(product);
            ProductImage image = new ProductImage();
            image.setProduct(product);
            image.setImageUrl(request.imageUrl().trim());
            image.setPrimary(true);
            image.setDisplayOrder(1);
            productImageRepository.save(image);
        }
        return toProductDto(product);
    }

    // Phương thức: Ngừng kinh doanh thay vì xóa dữ liệu đơn hàng đã phát sinh.
    @Transactional
    public void discontinueProduct(Long id) {
        Product product = productRepository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm"));
        product.setAvailable(false);
        productRepository.save(product);
    }

    private CategoryDto toCategoryDto(Category category) {
        long itemCount = productRepository.search(null, category.getId(), null, Pageable.unpaged()).getTotalElements();
        return new CategoryDto(category.getId(), category.getName(), category.getSlug(),
                category.getDescription(), category.getDisplayOrder(), category.isActive(), itemCount);
    }

    private ProductDto toProductDto(Product product) {
        String imageUrl = productImageRepository.findFirstByProductAndIsPrimaryTrueOrderByDisplayOrderAsc(product)
                .map(ProductImage::getImageUrl).orElse(null);
        return new ProductDto(product.getId(), product.getCategory().getId(),
                product.getCategory().getName(), product.getCode(), product.getName(), product.getSlug(),
                product.getDescription(), product.getBasePrice(), product.getCostPrice(),
                product.isAvailable(), product.isPopular(), product.isNew(),
                product.getPreparationTimeMinutes(), product.getDisplayOrder(), imageUrl);
    }

    private String createSlug(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        return normalized.isBlank() ? "item" : normalized;
    }
}
