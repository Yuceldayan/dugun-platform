package com.platform.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Hizmet türü ekleme/güncelleme isteği.
@Data
public class ServiceTypeRequest {

    @NotBlank(message = "Hizmet adı zorunlu")
    @Size(max = 100)
    private String name;              // "Halay", "Davul", "DJ", "Gelin Başı"

    private Integer displayOrder;     // null gelirse otomatik atanır
}