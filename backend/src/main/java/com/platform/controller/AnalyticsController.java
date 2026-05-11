package com.platform.controller;

import com.platform.dto.response.AnalyticsResponse;
import com.platform.entity.Business;
import com.platform.enums.BusinessEventType;
import com.platform.repository.BusinessRepository;
import com.platform.service.AnalyticsService;
import com.platform.service.BusinessService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Analytics endpoint'leri.
 *
 * PUBLIC:
 *   POST /api/analytics/track?businessId=5&type=PROFILE_VIEW
 *
 * ADMIN ONLY:
 *   GET  /api/analytics/summary          — tüm işletmeler, tüm zamanlar
 *   GET  /api/analytics/summary?days=30  — son N gün
 *   GET  /api/analytics/business/{id}    — tek işletme detay
 */
@Slf4j
@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final BusinessService businessService;

    // BusinessRepository'yi direkt inject ediyoruz — BusinessService'de findAll() yok.
    // Bu pattern mevcut mimaride kabul edilebilir; alternatif olarak BusinessService'e
    // findAll() metodu eklenebilir (tercih bu ise aşağıdaki yoruma bak).
    private final BusinessRepository businessRepository;

    // ── Track (herkese açık) ──────────────────────────────────────────────────

    @PostMapping("/track")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void track(
            @RequestParam Long businessId,
            @RequestParam BusinessEventType type,
            HttpServletRequest request) {

        String ip = extractIp(request);
        try {
            analyticsService.record(businessId, type, ip);
        } catch (Exception e) {
            log.error("Analytics track hatası business={} type={}", businessId, type, e);
        }
    }

    // ── Admin: tüm işletmeler özeti ───────────────────────────────────────────

    @GetMapping("/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AnalyticsResponse> summary(@RequestParam(defaultValue = "0") int days) {

        // businessRepository.findAll() kullanıyoruz — BusinessService.findAll() yok
        Map<Long, String> nameMap = new HashMap<>();
        for (Business b : businessRepository.findAll()) {
            nameMap.put(b.getId(), b.getName());
        }

        List<Object[]> rows = days > 0
                ? analyticsService.allBusinessSummarySince(LocalDateTime.now().minusDays(days))
                : analyticsService.allBusinessSummary();

        // rows: [businessId (Long), eventType (BusinessEventType), count (Long)]
        Map<Long, AnalyticsResponse> map = new LinkedHashMap<>();

        for (Object[] row : rows) {
            Long bId              = (Long) row[0];
            BusinessEventType t   = (BusinessEventType) row[1];
            long cnt              = (Long) row[2];

            AnalyticsResponse r = map.computeIfAbsent(bId, id -> {
                AnalyticsResponse ar = new AnalyticsResponse();
                ar.setBusinessId(id);
                ar.setBusinessName(nameMap.getOrDefault(id, "—"));
                return ar;
            });

            // days > 0 → "son N gün" alanlarına yaz; 0 = tüm zamanlar → total'a yaz
            if (days > 0) {
                switch (t) {
                    case PROFILE_VIEW   -> r.setLast30dProfileViews(cnt);
                    case WHATSAPP_CLICK -> r.setLast30dWhatsappClicks(cnt);
                    case PHONE_CLICK    -> r.setLast30dPhoneClicks(cnt);
                }
            } else {
                switch (t) {
                    case PROFILE_VIEW   -> r.setTotalProfileViews(cnt);
                    case WHATSAPP_CLICK -> r.setTotalWhatsappClicks(cnt);
                    case PHONE_CLICK    -> r.setTotalPhoneClicks(cnt);
                }
            }
        }

        return new ArrayList<>(map.values());
    }

    // ── Admin: tek işletme detay ──────────────────────────────────────────────

    @GetMapping("/business/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AnalyticsResponse businessDetail(@PathVariable Long id) {
        Business business = businessService.getById(id);

        LocalDateTime now    = LocalDateTime.now();
        LocalDateTime ago7d  = now.minusDays(7);
        LocalDateTime ago30d = now.minusDays(30);

        AnalyticsResponse r = new AnalyticsResponse();
        r.setBusinessId(id);
        r.setBusinessName(business.getName());

        // Toplam (tüm zamanlar)
        r.setTotalProfileViews(analyticsService.count(id, BusinessEventType.PROFILE_VIEW));
        r.setTotalWhatsappClicks(analyticsService.count(id, BusinessEventType.WHATSAPP_CLICK));
        r.setTotalPhoneClicks(analyticsService.count(id, BusinessEventType.PHONE_CLICK));

        // Son 30 gün
        r.setLast30dProfileViews(analyticsService.countSince(id, BusinessEventType.PROFILE_VIEW, ago30d));
        r.setLast30dWhatsappClicks(analyticsService.countSince(id, BusinessEventType.WHATSAPP_CLICK, ago30d));
        r.setLast30dPhoneClicks(analyticsService.countSince(id, BusinessEventType.PHONE_CLICK, ago30d));

        // Son 7 gün
        r.setLast7dProfileViews(analyticsService.countSince(id, BusinessEventType.PROFILE_VIEW, ago7d));
        r.setLast7dWhatsappClicks(analyticsService.countSince(id, BusinessEventType.WHATSAPP_CLICK, ago7d));
        r.setLast7dPhoneClicks(analyticsService.countSince(id, BusinessEventType.PHONE_CLICK, ago7d));

        return r;
    }

    // ── IP extraction ─────────────────────────────────────────────────────────

    private String extractIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }
}