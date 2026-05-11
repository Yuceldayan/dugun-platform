package com.platform.dto.request;

import com.platform.enums.CategoryType;
import jakarta.validation.constraints.*;
import lombok.Data;

// Vendor self-register isteği — User + Business birlikte oluşturulur.
@Data
public class RegisterRequest {

    // ---------- Hesap bilgileri ----------
    @NotBlank(message = "Email zorunlu")
    @Email(message = "Geçerli bir email girin")
    @Size(max = 100)
    private String email;

    @NotBlank(message = "Şifre zorunlu")
    @Size(min = 6, max = 100, message = "Şifre en az 6 karakter olmalı")
    private String password;

    // ---------- İşletme bilgileri ----------
    @NotBlank(message = "İşletme adı zorunlu")
    @Size(max = 100)
    private String businessName;

    @NotBlank(message = "Açıklama zorunlu (en az 20 karakter)")
    @Size(min = 20, max = 2000)
    private String description;

    // phone veya whatsapp en az biri olmalı — service'te kontrol ediyoruz
    @Size(max = 20)
    private String phone;

    @Size(max = 20)
    private String whatsapp;

    @NotNull(message = "Kategori seçilmeli")
    private CategoryType category;

    @NotNull(message = "Şehir seçilmeli")
    private Long cityId;
}