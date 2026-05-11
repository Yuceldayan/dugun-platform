package com.platform.dto.request;

import com.platform.enums.CategoryType;
import jakarta.validation.constraints.*;
import lombok.Data;

// Yeni işletme oluşturma — zorunlu alanlar burada validate edilir.
@Data
public class BusinessCreateRequest {

    @NotBlank(message = "İşletme adı zorunlu")
    @Size(max = 100, message = "İsim en fazla 100 karakter olabilir")
    private String name;

    @NotBlank(message = "Açıklama zorunlu (en az 20 karakter)")
    @Size(min = 20, max = 2000, message = "Açıklama 20-2000 karakter arasında olmalı")
    private String description;

    @Size(max = 20)
    private String phone;          // phone veya whatsapp en az biri dolu olmalı

    @Size(max = 20)
    private String whatsapp;       // (controller'da kontrol edilecek)

    @Email(message = "Geçerli bir email girin")
    @Size(max = 100)
    private String email;          // opsiyonel

    @Size(max = 500)
    private String thumbnailUrl;   // sonra MediaService doldurabilir

    @PositiveOrZero(message = "Min fiyat negatif olamaz")
    private Integer minPrice;

    @PositiveOrZero(message = "Max fiyat negatif olamaz")
    private Integer maxPrice;

    @NotNull(message = "Kategori seçilmeli")
    private CategoryType category;

    @NotNull(message = "Şehir seçilmeli")
    private Long cityId;
}