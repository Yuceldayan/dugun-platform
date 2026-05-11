package com.platform.dto.response;

import com.platform.entity.City;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CityAdminResponse {
    private Long id;
    private String name;
    private String district;
    private boolean active;
    private long businessCount;

    public static CityAdminResponse from(City city, long businessCount) {
        return new CityAdminResponse(
                city.getId(),
                city.getName(),
                city.getDistrict(),
                city.isActive(),
                businessCount
        );
    }
}