package com.platform.dto.response;

import com.platform.entity.PriceInfo;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PriceInfoResponse {

    private Integer weddingMinPrice;
    private Integer weddingMaxPrice;
    private Integer engagementMinPrice;
    private Integer engagementMaxPrice;
    private Integer entertainmentMinPrice;
    private Integer entertainmentMaxPrice;
    private String currency;
    private String notes;

    public static PriceInfoResponse from(PriceInfo p) {
        PriceInfoResponse r = new PriceInfoResponse();
        r.setWeddingMinPrice(p.getWeddingMinPrice());
        r.setWeddingMaxPrice(p.getWeddingMaxPrice());
        r.setEngagementMinPrice(p.getEngagementMinPrice());
        r.setEngagementMaxPrice(p.getEngagementMaxPrice());
        r.setEntertainmentMinPrice(p.getEntertainmentMinPrice());
        r.setEntertainmentMaxPrice(p.getEntertainmentMaxPrice());
        r.setCurrency(p.getCurrency());
        r.setNotes(p.getNotes());
        return r;
    }
}