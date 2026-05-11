package com.platform.dto.request;

import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Fiyat bilgisi update isteği — tüm alanlar opsiyonel.
@Data
public class PriceInfoUpdateRequest {

    @PositiveOrZero
    private Integer weddingMinPrice;
    @PositiveOrZero
    private Integer weddingMaxPrice;

    @PositiveOrZero
    private Integer engagementMinPrice;
    @PositiveOrZero
    private Integer engagementMaxPrice;

    @PositiveOrZero
    private Integer entertainmentMinPrice;
    @PositiveOrZero
    private Integer entertainmentMaxPrice;

    @Size(max = 10)
    private String currency;          // null gelirse "TL" kalır

    @Size(max = 500)
    private String notes;             // "Mesafeye göre değişir" gibi
}