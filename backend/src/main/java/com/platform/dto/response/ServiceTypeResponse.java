package com.platform.dto.response;

import com.platform.entity.ServiceType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServiceTypeResponse {

    private Long id;
    private String name;
    private Integer displayOrder;

    public static ServiceTypeResponse from(ServiceType s) {
        ServiceTypeResponse r = new ServiceTypeResponse();
        r.setId(s.getId());
        r.setName(s.getName());
        r.setDisplayOrder(s.getDisplayOrder());
        return r;
    }
}