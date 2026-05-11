package com.platform.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CityUpdateRequest {

    @Size(min = 2, max = 50, message = "Şehir adı 2-50 karakter olmalı")
    private String name;

    @Size(min = 2, max = 50, message = "İlçe adı 2-50 karakter olmalı")
    private String district;

    private Boolean active;
}