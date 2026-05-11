package com.platform.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.platform.dto.request.PriceInfoUpdateRequest;
import com.platform.dto.response.PriceInfoResponse;
import com.platform.service.PriceInfoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/prices")
@RequiredArgsConstructor
public class PriceInfoController {

    private final PriceInfoService priceInfoService;

    @GetMapping("/business/{businessId}")
    public ResponseEntity<PriceInfoResponse> get(@PathVariable Long businessId) {
        return priceInfoService.getByBusinessId(businessId)
                .map(p -> ResponseEntity.ok(PriceInfoResponse.from(p)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NO_CONTENT).build());
    }

    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #businessId)")
    @PutMapping("/business/{businessId}")
    public PriceInfoResponse upsert(
            @PathVariable Long businessId,
            @Valid @RequestBody PriceInfoUpdateRequest request) {
        return PriceInfoResponse.from(priceInfoService.upsert(businessId, request));
    }
}