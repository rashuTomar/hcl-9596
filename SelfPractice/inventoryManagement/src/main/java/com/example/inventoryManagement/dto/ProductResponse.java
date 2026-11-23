package com.example.inventoryManagement.dto;

import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String name,
        String sku,
        BigDecimal price,
        int quantity,
        int reorderLevel,
        Long categoryId,
        String categoryName,
        Long supplierId,
        String supplierName) {
}
