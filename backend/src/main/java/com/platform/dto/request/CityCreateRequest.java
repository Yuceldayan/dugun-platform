package com.platform.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CityCreateRequest {

    @NotBlank(message = "Şehir adı boş olamaz")
    @Size(min = 2, max = 50, message = "Şehir adı 2-50 karakter olmalı")
    private String name;

    @NotBlank(message = "İlçe adı boş olamaz")
    @Size(min = 2, max = 50, message = "İlçe adı 2-50 karakter olmalı")
    private String district;

    private Boolean active = true;
}