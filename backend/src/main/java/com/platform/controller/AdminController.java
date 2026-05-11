package com.platform.controller;

import com.platform.dto.response.DashboardStatsResponse;
import com.platform.dto.response.IncompleteProfileResponse;
import com.platform.entity.User;
import com.platform.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Admin endpoint'leri.
// SecurityConfig'te /api/admin/** zaten hasRole("ADMIN") ile korunuyor.
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    // GET /api/admin/dashboard — istatistik özeti
    @GetMapping("/dashboard")
    public DashboardStatsResponse dashboard() {
        return adminService.getDashboardStats();
    }

    // GET /api/admin/incomplete — eksik profil listesi
    @GetMapping("/incomplete")
    public List<IncompleteProfileResponse> incompleteProfiles() {
        return adminService.getIncompleteProfiles();
    }

    // GET /api/admin/vendors — tüm vendor'lar
    @GetMapping("/vendors")
    public List<User> vendors() {
        return adminService.getAllVendors();
    }
}