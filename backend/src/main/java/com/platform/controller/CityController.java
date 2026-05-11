package com.platform.controller;

import com.platform.dto.request.CityCreateRequest;
import com.platform.dto.request.CityUpdateRequest;
import com.platform.dto.response.CityAdminResponse;
import com.platform.entity.City;
import com.platform.service.CityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CityController {

    private final CityService cityService;

    // ============ PUBLIC ============

    @GetMapping("/api/cities")
    public List<City> getAll() {
        return cityService.getAllActive();
    }

    @GetMapping("/api/cities/{name}/districts")
    public List<City> getDistricts(@PathVariable String name) {
        return cityService.getDistrictsOf(name);
    }

    // ============ ADMIN ============
    // SecurityConfig'teki "/api/admin/**" → ADMIN role kuralı bunları otomatik korur

    @GetMapping("/api/admin/cities")
    public List<CityAdminResponse> getAllAdmin() {
        return cityService.getAllAdmin();
    }

    @GetMapping("/api/admin/cities/{id}")
    public CityAdminResponse getByIdAdmin(@PathVariable Long id) {
        return cityService.getByIdAdmin(id);
    }

    @PostMapping("/api/admin/cities")
    public ResponseEntity<CityAdminResponse> create(@Valid @RequestBody CityCreateRequest req) {
        CityAdminResponse created = cityService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/api/admin/cities/{id}")
    public CityAdminResponse update(
            @PathVariable Long id,
            @Valid @RequestBody CityUpdateRequest req) {
        return cityService.update(id, req);
    }

    @DeleteMapping("/api/admin/cities/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        cityService.delete(id);
        return ResponseEntity.noContent().build();
    }
}