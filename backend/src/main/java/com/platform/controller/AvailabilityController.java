package com.platform.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.platform.dto.request.AvailabilityUpdateRequest;
import com.platform.dto.response.AvailabilityResponse;
import com.platform.service.AvailabilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/availability")
@RequiredArgsConstructor
public class AvailabilityController {

    private final AvailabilityService availabilityService;

    @GetMapping("/{businessId}")
    public AvailabilityResponse get(@PathVariable Long businessId) {
        return AvailabilityResponse.from(availabilityService.getOrCreate(businessId));
    }

    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #businessId)")
    @PutMapping("/{businessId}")
    public AvailabilityResponse update(
            @PathVariable Long businessId,
            @Valid @RequestBody AvailabilityUpdateRequest request) {

        availabilityService.setStatus(businessId, request.getStatus());

        if (request.getBusyDates() != null) {
            return AvailabilityResponse.from(
                    availabilityService.setBusyDates(businessId, request.getBusyDates()));
        }

        return AvailabilityResponse.from(availabilityService.getOrCreate(businessId));
    }
}