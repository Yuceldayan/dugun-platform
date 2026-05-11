package com.platform.dto.response;

import com.platform.entity.Availability;
import com.platform.enums.AvailabilityStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AvailabilityResponse {

    private AvailabilityStatus status;
    private List<LocalDate> busyDates;
    private LocalDateTime lastUpdated;

    public static AvailabilityResponse from(Availability a) {
        AvailabilityResponse r = new AvailabilityResponse();
        r.setStatus(a.getStatus());
        r.setBusyDates(a.getBusyDates());
        r.setLastUpdated(a.getLastUpdated());
        return r;
    }
}