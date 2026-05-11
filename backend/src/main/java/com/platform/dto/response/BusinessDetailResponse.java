package com.platform.dto.response;

import com.platform.entity.Business;
import com.platform.enums.BusinessStatus;
import com.platform.enums.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

// Detay sayfası için tam versiyon (tüm yan veriler dahil).
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BusinessDetailResponse {

    // Temel bilgiler
    private Long id;
    private String name;
    private String description;
    private String phone;
    private String whatsapp;
    private String email;
    private String thumbnailUrl;
    private Integer minPrice;
    private Integer maxPrice;
    private BusinessStatus status;

    // İlişkiler (flat — frontend'in kullandığı şekilde)
    private CategoryType category;
    private String cityName;
    private String district;

    // Yan veriler (controller bunları ayrıca doldurur)
    private List<MediaResponse> media;
    private PriceInfoResponse priceInfo;
    private AvailabilityResponse availability;
    private List<ServiceTypeResponse> serviceTypes;

    // Tarih damgaları
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Sadece Business'tan gelen alanları doldurur.
    // media/priceInfo/availability/serviceTypes alanları controller'da set edilir.
    public static BusinessDetailResponse from(Business b) {
        BusinessDetailResponse r = new BusinessDetailResponse();
        r.setId(b.getId());
        r.setName(b.getName());
        r.setDescription(b.getDescription());
        r.setPhone(b.getPhone());
        r.setWhatsapp(b.getWhatsapp());
        r.setEmail(b.getEmail());
        r.setThumbnailUrl(b.getThumbnailUrl());
        r.setMinPrice(b.getMinPrice());
        r.setMaxPrice(b.getMaxPrice());
        r.setStatus(b.getStatus());
        r.setCategory(b.getCategory() != null ? b.getCategory().getType() : null);
        r.setCityName(b.getCity() != null ? b.getCity().getName() : null);
        r.setDistrict(b.getCity() != null ? b.getCity().getDistrict() : null);
        r.setCreatedAt(b.getCreatedAt());
        r.setUpdatedAt(b.getUpdatedAt());
        return r;
    }
}