package com.example.inventoryManagement.service;

import com.example.inventoryManagement.dto.ProductRequest;
import com.example.inventoryManagement.dto.ProductResponse;
import com.example.inventoryManagement.entity.Category;
import com.example.inventoryManagement.entity.Product;
import com.example.inventoryManagement.entity.Supplier;
import com.example.inventoryManagement.repository.CategoryRepository;
import com.example.inventoryManagement.repository.ProductRepository;
import com.example.inventoryManagement.repository.SupplierRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Set;

@Service
@Transactional
public class ProductService {
    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "name", "sku", "price", "quantity");

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            SupplierRepository supplierRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
    }

    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsBySkuIgnoreCase(request.sku().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }

        Product product = new Product();
        applyRequest(product, request);
        return toResponse(productRepository.save(product));
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findAll(
            int page,
            int size,
            String sortBy,
            Sort.Direction direction,
            String search,
            Long categoryId,
            Long supplierId,
            BigDecimal minPrice,
            BigDecimal maxPrice) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be between 1 and 100");
        }
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported sort field");
        }
        if ((minPrice != null && minPrice.signum() < 0)
                || (maxPrice != null && maxPrice.signum() < 0)
                || (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid price range");
        }

        Specification<Product> specification = Specification.where(notDeleted());
        if (search != null && !search.isBlank()) {
            String term = "%" + search.trim().toLowerCase() + "%";
            specification = specification.and((root, query, builder) -> builder.or(
                    builder.like(builder.lower(root.get("name")), term),
                    builder.like(builder.lower(root.get("sku")), term)));
        }
        if (categoryId != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("category").get("id"), categoryId));
        }
        if (supplierId != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("supplier").get("id"), supplierId));
        }
        if (minPrice != null) {
            specification = specification.and((root, query, builder) ->
                    builder.greaterThanOrEqualTo(root.get("price"), minPrice));
        }
        if (maxPrice != null) {
            specification = specification.and((root, query, builder) ->
                    builder.lessThanOrEqualTo(root.get("price"), maxPrice));
        }

        return productRepository.findAll(specification, PageRequest.of(page, size, Sort.by(direction, sortBy)))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return toResponse(getActiveProduct(id));
    }

    public ProductResponse update(Long id, ProductRequest request) {
        Product product = getActiveProduct(id);
        if (productRepository.existsBySkuIgnoreCaseAndIdNot(request.sku().trim(), id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }
        applyRequest(product, request);
        return toResponse(productRepository.save(product));
    }

    public void delete(Long id) {
        Product product = getActiveProduct(id);
        product.setDeleted(true);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findLowStock(int page, int size) {
        validatePage(page, size);
        Specification<Product> specification = notDeleted().and((root, query, builder) ->
                builder.lessThanOrEqualTo(root.get("quantity"), root.get("reorderLevel")));
        return productRepository.findAll(specification, PageRequest.of(page, size, Sort.by("name")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findOutOfStock(int page, int size) {
        validatePage(page, size);
        Specification<Product> specification = notDeleted().and((root, query, builder) ->
                builder.equal(root.get("quantity"), 0));
        return productRepository.findAll(specification, PageRequest.of(page, size, Sort.by("name")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public int getStock(Long id) {
        return getActiveProduct(id).getQuantity();
    }

    @Transactional(readOnly = true)
    public BigDecimal getInventoryValue() {
        return productRepository.calculateInventoryValue();
    }

    private void applyRequest(Product product, ProductRequest request) {
        product.setName(request.name().trim());
        product.setSku(request.sku().trim());
        product.setPrice(request.price());
        product.setQuantity(request.quantity() == null ? 0 : request.quantity());
        product.setReorderLevel(request.reorderLevel() == null ? 0 : request.reorderLevel());
        product.setCategory(resolveCategory(request.categoryId()));
        product.setSupplier(resolveSupplier(request.supplierId()));
    }

    private Category resolveCategory(Long id) {
        if (id == null) {
            return null;
        }
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
    }

    private Supplier resolveSupplier(Long id) {
        if (id == null) {
            return null;
        }
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supplier not found"));
    }

    private Product getActiveProduct(Long id) {
        return productRepository.findByIdAndDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be non-negative and size must be between 1 and 100");
        }
    }

    private Specification<Product> notDeleted() {
        return (root, query, builder) -> builder.isFalse(root.get("deleted"));
    }

    private ProductResponse toResponse(Product product) {
        Category category = product.getCategory();
        Supplier supplier = product.getSupplier();
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getPrice(),
                product.getQuantity(),
                product.getReorderLevel(),
                category == null ? null : category.getId(),
                category == null ? null : category.getName(),
                supplier == null ? null : supplier.getId(),
                supplier == null ? null : supplier.getName());
    }
}
