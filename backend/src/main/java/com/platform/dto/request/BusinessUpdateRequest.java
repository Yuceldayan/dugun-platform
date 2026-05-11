package com.platform.dto.request;

import com.platform.enums.CategoryType;
import jakarta.validation.constraints.*;
import lombok.Data;

// İşletme güncelleme — tüm alanlar opsiyonel, sadece dolu gelenler uygulanır.
@Data
public class BusinessUpdateRequest {

    @Size(max = 100)
    private String name;

    @Size(min = 20, max = 2000)
    private String description;

    @Size(max = 20)
    private String phone;

    @Size(max = 20)
    private String whatsapp;

    @Email
    @Size(max = 100)
    private String email;

    @Size(max = 500)
    private String thumbnailUrl;

    @PositiveOrZero
    private Integer minPrice;

    @PositiveOrZero
    private Integer maxPrice;

    private CategoryType category;

    private Long cityId;
}