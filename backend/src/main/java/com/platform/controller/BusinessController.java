package com.platform.controller;

import com.platform.dto.request.BusinessCreateRequest;
import com.platform.dto.request.BusinessUpdateRequest;
import com.platform.dto.response.AvailabilityResponse;
import com.platform.dto.response.BusinessDetailResponse;
import com.platform.dto.response.BusinessResponse;
import com.platform.dto.response.MediaResponse;
import com.platform.dto.response.PagedResponse;
import com.platform.dto.response.PriceInfoResponse;
import com.platform.dto.response.ServiceTypeResponse;
import com.platform.entity.Business;
import com.platform.entity.Category;
import com.platform.entity.City;
import com.platform.enums.BusinessStatus;
import com.platform.enums.CategoryType;
import com.platform.repository.CategoryRepository;
import com.platform.repository.CityRepository;
import com.platform.repository.PriceInfoRepository;
import com.platform.repository.ServiceTypeRepository;
import com.platform.service.AvailabilityService;
import com.platform.service.BusinessService;
import com.platform.service.MediaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/businesses")
@RequiredArgsConstructor
public class BusinessController {

    private final BusinessService businessService;
    private final MediaService mediaService;
    private final AvailabilityService availabilityService;
    private final CategoryRepository categoryRepository;
    private final CityRepository cityRepository;
    private final PriceInfoRepository priceInfoRepository;
    private final ServiceTypeRepository serviceTypeRepository;

    @Value("${app.storage.base-url:http://localhost:8080/uploads}")
    private String storageBaseUrl;

    // ── Listeleme ──────────────────────────────────────────────────────────────

    @GetMapping
    public PagedResponse<BusinessResponse> list(
            @RequestParam(required = false) CategoryType category,
            @RequestParam(required = false) Long cityId,
            @RequestParam(required = false, defaultValue = "false") boolean all,
            Pageable pageable) {

        Page<Business> page;

        if (all) {
            page = businessService.getAllPaged(pageable);
        } else if (category != null && cityId != null) {
            page = businessService.getByCategoryAndCity(category, cityId, pageable);
        } else if (category != null) {
            page = businessService.getByCategory(category, pageable);
        } else {
            page = businessService.getActive(pageable);
        }

        // storageBaseUrl her karta geçiliyor — thumbnailUrl tutarlı tam URL olarak gelir
        return PagedResponse.from(page, b -> BusinessResponse.from(b, storageBaseUrl));
    }

    @GetMapping("/featured")
    public List<BusinessResponse> featured() {
        return businessService.getFeatured().stream()
                .map(b -> BusinessResponse.from(b, storageBaseUrl))
                .toList();
    }

    // ── Detay ──────────────────────────────────────────────────────────────────

    @GetMapping("/{id}")
    public BusinessDetailResponse detail(@PathVariable Long id) {
        Business business = businessService.getById(id);
        BusinessDetailResponse response = BusinessDetailResponse.from(business);

        // thumbnailUrl'i tam URL'e çevir (liste endpoint'iyle tutarlı olsun)
        response.setThumbnailUrl(
                BusinessResponse.buildUrl(business.getThumbnailUrl(), storageBaseUrl)
        );

        // Media listesi — her item tam URL ile
        response.setMedia(
                mediaService.getByBusinessId(id).stream()
                        .map(media -> MediaResponse.from(media, buildUrl(media.getUrl())))
                        .toList()
        );

        priceInfoRepository.findByBusinessId(id)
                .map(PriceInfoResponse::from)
                .ifPresent(response::setPriceInfo);

        response.setAvailability(
                AvailabilityResponse.from(availabilityService.getOrCreate(id))
        );

        response.setServiceTypes(
                serviceTypeRepository.findByBusinessIdOrderByDisplayOrderAsc(id).stream()
                        .map(ServiceTypeResponse::from)
                        .toList()
        );

        return response;
    }

    // ── CRUD ───────────────────────────────────────────────────────────────────

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BusinessResponse create(@Valid @RequestBody BusinessCreateRequest request) {
        Business business = new Business();
        applyCreate(business, request);
        return BusinessResponse.from(businessService.save(business), storageBaseUrl);
    }

    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #id)")
    @PutMapping("/{id}")
    public BusinessResponse update(
            @PathVariable Long id,
            @Valid @RequestBody BusinessUpdateRequest request) {

        Business business = businessService.getById(id);
        applyUpdate(business, request);
        return BusinessResponse.from(businessService.save(business), storageBaseUrl);
    }

    @PatchMapping("/{id}/status")
    public BusinessResponse changeStatus(
            @PathVariable Long id,
            @RequestParam BusinessStatus status) {

        return BusinessResponse.from(businessService.changeStatus(id, status), storageBaseUrl);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        businessService.delete(id);
    }

    // ── Private helpers ────────────────────────────────────────────────────────

    private void applyCreate(Business b, BusinessCreateRequest req) {
        b.setName(req.getName());
        b.setDescription(req.getDescription());
        b.setPhone(req.getPhone());
        b.setWhatsapp(req.getWhatsapp());
        b.setEmail(req.getEmail());
        b.setThumbnailUrl(req.getThumbnailUrl());
        b.setMinPrice(req.getMinPrice());
        b.setMaxPrice(req.getMaxPrice());
        b.setCategory(loadCategory(req.getCategory()));
        b.setCity(loadCity(req.getCityId()));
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
        if (req.getCategory() != null)     b.setCategory(loadCategory(req.getCategory()));
        if (req.getCityId() != null)       b.setCity(loadCity(req.getCityId()));
    }

    private Category loadCategory(CategoryType type) {
        return categoryRepository.findByType(type)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Kategori bulunamadı: " + type));
    }

    private City loadCity(Long cityId) {
        return cityRepository.findById(cityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Şehir bulunamadı: id=" + cityId));
    }

    /**
     * Media filename → tam URL.
     * BusinessResponse.buildUrl() ile aynı mantık; burada media nesneleri için kullanılır.
     */
    private String buildUrl(String filename) {
        return BusinessResponse.buildUrl(filename, storageBaseUrl);
    }
}