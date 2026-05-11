package com.platform.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.platform.dto.request.ServiceTypeRequest;
import com.platform.dto.response.ServiceTypeResponse;
import com.platform.service.ServiceTypeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-types")
@RequiredArgsConstructor
public class ServiceTypeController {

    private final ServiceTypeService serviceTypeService;

    // GET /api/service-types/business/5
    @GetMapping("/business/{businessId}")
    public List<ServiceTypeResponse> getByBusiness(@PathVariable Long businessId) {
        return serviceTypeService.getByBusinessId(businessId).stream()
                .map(ServiceTypeResponse::from)
                .toList();
    }

    // POST /api/service-types/business/5 — tek tek hizmet türü ekle
    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #businessId)")
    @PostMapping("/business/{businessId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceTypeResponse add(
            @PathVariable Long businessId,
            @Valid @RequestBody ServiceTypeRequest request) {
        return ServiceTypeResponse.from(serviceTypeService.add(businessId, request));
    }

    // PUT /api/service-types/business/5 — tüm hizmetleri verilen listeyle değiştir
    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #businessId)")
    @PutMapping("/business/{businessId}")
    public List<ServiceTypeResponse> replaceAll(
            @PathVariable Long businessId,
            @Valid @RequestBody List<ServiceTypeRequest> requests) {
        return serviceTypeService.replaceAll(businessId, requests).stream()
                .map(ServiceTypeResponse::from)
                .toList();
    }

    // DELETE /api/service-types/12 — tekil silme
    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canDeleteServiceType(authentication, #id)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        serviceTypeService.delete(id);
    }
}