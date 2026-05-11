package com.platform.controller;

import com.platform.dto.request.AvailabilityUpdateRequest;
import com.platform.dto.request.BusinessUpdateRequest;
import com.platform.dto.response.AvailabilityResponse;
import com.platform.dto.response.BusinessDetailResponse;
import com.platform.dto.response.BusinessResponse;
import com.platform.dto.response.MediaResponse;
import com.platform.dto.response.PriceInfoResponse;
import com.platform.dto.response.ServiceTypeResponse;
import com.platform.entity.Business;
import com.platform.entity.User;
import com.platform.repository.PriceInfoRepository;
import com.platform.repository.ServiceTypeRepository;
import com.platform.repository.UserRepository;
import com.platform.service.AvailabilityService;
import com.platform.service.BusinessService;
import com.platform.service.MediaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/vendor")
@RequiredArgsConstructor
@PreAuthorize("hasRole('VENDOR')")
public class VendorController {

    private final UserRepository userRepository;
    private final BusinessService businessService;
    private final MediaService mediaService;
    private final AvailabilityService availabilityService;
    private final PriceInfoRepository priceInfoRepository;
    private final ServiceTypeRepository serviceTypeRepository;

    @Value("${app.storage.base-url:http://localhost:8080/uploads}")
    private String storageBaseUrl;

    @GetMapping("/me")
    public BusinessDetailResponse me(Authentication auth) {
        Business business = ownBusiness(auth);
        BusinessDetailResponse response = BusinessDetailResponse.from(business);

        // thumbnailUrl'i tam URL'e çevir (BusinessController ile tutarlı)
        response.setThumbnailUrl(
                BusinessResponse.buildUrl(business.getThumbnailUrl(), storageBaseUrl)
        );

        response.setMedia(
                mediaService.getByBusinessId(business.getId()).stream()
                        .map(media -> MediaResponse.from(media, buildUrl(media.getUrl())))
                        .toList()
        );

        priceInfoRepository.findByBusinessId(business.getId())
                .map(PriceInfoResponse::from)
                .ifPresent(response::setPriceInfo);

        response.setAvailability(
                AvailabilityResponse.from(
                        availabilityService.getOrCreate(business.getId())
                )
        );

        response.setServiceTypes(
                serviceTypeRepository.findByBusinessIdOrderByDisplayOrderAsc(business.getId())
                        .stream()
                        .map(ServiceTypeResponse::from)
                        .toList()
        );

        return response;
    }

    @PutMapping("/me")
    public BusinessResponse updateMe(
            Authentication auth,
            @Valid @RequestBody BusinessUpdateRequest request) {

        Business business = ownBusiness(auth);
        applyUpdate(business, request);
        // storageBaseUrl ikinci parametre olarak geçiliyor
        return BusinessResponse.from(businessService.save(business), storageBaseUrl);
    }

    @PutMapping("/availability")
    public AvailabilityResponse updateAvailability(
            Authentication auth,
            @Valid @RequestBody AvailabilityUpdateRequest request) {

        Long businessId = ownBusiness(auth).getId();

        availabilityService.setStatus(businessId, request.getStatus());

        if (request.getBusyDates() != null) {
            return AvailabilityResponse.from(
                    availabilityService.setBusyDates(businessId, request.getBusyDates())
            );
        }

        return AvailabilityResponse.from(availabilityService.getOrCreate(businessId));
    }

    // ── Private helpers ────────────────────────────────────────────────────────

    private Business ownBusiness(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Kullanıcı bulunamadı"
                ));

        if (user.getBusinessId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Bu vendor henüz bir işletmeye bağlı değil. Yöneticinize başvurun."
            );
        }

        return businessService.getById(user.getBusinessId());
    }

    private void applyUpdate(Business b, BusinessUpdateRequest req) {
        if (req.getName() != null)         b.setName(req.getName());
        if (req.getDescription() != null)  b.setDescription(req.getDescription());
        if (req.getPhone() != null)        b.setPhone(req.getPhone());
        if (req.getWhatsapp() != null)     b.setWhatsapp(req.getWhatsapp());
        if (req.getEmail() != null)        b.setEmail(req.getEmail());
        if (req.getThumbnailUrl() != null) b.setThumbnailUrl(req.getThumbnailUrl());
        if (req.getMinPrice() != null)     b.setMinPrice(req.getMinPrice());
        if (req.getMaxPrice() != null)     b.setMaxPrice(req.getMaxPrice());
    }

    /**
     * Media filename → tam URL.
     * BusinessResponse.buildUrl() üzerinden çalışır — tek kaynak.
     */
    private String buildUrl(String filename) {
        return BusinessResponse.buildUrl(filename, storageBaseUrl);
    }
}