package com.platform.dto.response;

import com.platform.entity.Business;
import com.platform.enums.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

// Bir eksik profilin admin paneli için özeti.
@Data
@NoArgsConstructor
@AllArgsConstructor
public class IncompleteProfileResponse {

    private Long businessId;
    private String businessName;
    private CategoryType category;
    private String cityName;
    private List<String> missingFields;   // ["video", "telefon", "açıklama", "görsel"]

    public static IncompleteProfileResponse of(Business b, List<String> missing) {
        return new IncompleteProfileResponse(
                b.getId(),
                b.getName(),
                b.getCategory() != null ? b.getCategory().getType() : null,
                b.getCity() != null ? b.getCity().getName() : null,
                missing
        );
    }
}