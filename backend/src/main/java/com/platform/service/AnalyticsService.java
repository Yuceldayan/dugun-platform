package com.platform.service;

import com.platform.entity.Business;
import com.platform.entity.BusinessEvent;
import com.platform.enums.BusinessEventType;
import com.platform.repository.BusinessEventRepository;
import com.platform.repository.BusinessRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;

/**
 * Analytics iş mantığı.
 *
 * Spam koruması: Redis olmadan DB'de yapılır.
 * Aynı IP + businessId + eventType kombinasyonu COOLDOWN dakika içinde
 * tekrar yazılmaz. Cooldown değerleri event tipine göre farklı:
 *   PROFILE_VIEW   → 30 dk
 *   WHATSAPP_CLICK → 60 dk
 *   PHONE_CLICK    → 60 dk
 *
 * IP KVKK/GDPR: Orijinal IP saklanmaz; SHA-256 hash'i yazılır.
 *
 * Scheduled cleanup: Her gün gece yarısı 180 günden eski event'ler silinir.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final BusinessEventRepository eventRepository;
    private final BusinessRepository businessRepository;

    // Cooldown süreleri (dakika)
    private static final int COOLDOWN_PROFILE_VIEW   = 30;
    private static final int COOLDOWN_CLICK          = 60;

    // Retention süresi (gün) — bu kadar günden eskiler silinir
    private static final int RETENTION_DAYS = 180;

    // ── Event kaydetme ────────────────────────────────────────────────────────

    /**
     * Event'i kaydeder. Spam limiti aşılmışsa sessizce geçer (hata fırlatmaz).
     * Controller bu metodu async çağırabilir — kullanıcı UI'ı bloke olmasın.
     *
     * @param businessId hedef işletme ID
     * @param eventType  PROFILE_VIEW | WHATSAPP_CLICK | PHONE_CLICK
     * @param rawIp      HttpServletRequest'ten alınan IP (X-Forwarded-For öncelikli)
     */
    @Transactional
    public void record(Long businessId, BusinessEventType eventType, String rawIp) {
        String ipHash = hashIp(rawIp);
        int cooldownMinutes = cooldownFor(eventType);
        LocalDateTime since = LocalDateTime.now().minusMinutes(cooldownMinutes);

        // Spam kontrolü
        boolean isDuplicate = eventRepository
                .existsByBusinessIdAndEventTypeAndIpHashAndCreatedAtAfter(
                        businessId, eventType, ipHash, since);

        if (isDuplicate) {
            log.debug("Analytics: spam engellendi business={} type={}", businessId, eventType);
            return;
        }

        Business business = businessRepository.findById(businessId).orElse(null);
        if (business == null) {
            log.warn("Analytics: business bulunamadı id={}", businessId);
            return;
        }

        BusinessEvent event = new BusinessEvent();
        event.setBusiness(business);
        event.setEventType(eventType);
        event.setIpHash(ipHash);
        eventRepository.save(event);

        log.debug("Analytics: kaydedildi business={} type={}", businessId, eventType);
    }

    // ── Tek işletme istatistikleri ────────────────────────────────────────────

    public long count(Long businessId, BusinessEventType type) {
        return eventRepository.countByBusinessIdAndEventType(businessId, type);
    }

    public long countSince(Long businessId, BusinessEventType type, LocalDateTime since) {
        return eventRepository.countByBusinessIdAndEventTypeAndCreatedAtBetween(
                businessId, type, since, LocalDateTime.now());
    }

    /**
     * Tek işletme için günlük dağılım (grafik).
     * Döner: [ {date, profileViews, whatsappClicks, phoneCLicks}, ... ]
     */
    public java.util.List<Object[]> dailyCounts(Long businessId, LocalDateTime since) {
        return eventRepository.dailyCountsByBusiness(businessId, since);
    }

    // ── Admin: tüm işletmeler özeti ───────────────────────────────────────────

    public java.util.List<Object[]> allBusinessSummary() {
        return eventRepository.countGroupedByBusinessAndType();
    }

    public java.util.List<Object[]> allBusinessSummarySince(LocalDateTime since) {
        return eventRepository.countGroupedByBusinessAndTypeSince(since);
    }

    // ── Scheduled cleanup ─────────────────────────────────────────────────────

    /**
     * Her gün 00:05'te RETENTION_DAYS günden eski event'leri siler.
     * Production'da bu job ayrı @Scheduled servisine taşınabilir.
     */
    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void cleanupOldEvents() {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(RETENTION_DAYS);
        eventRepository.deleteByCreatedAtBefore(cutoff);
        log.info("Analytics cleanup: {} gün öncesi silindi.", RETENTION_DAYS);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private int cooldownFor(BusinessEventType type) {
        return switch (type) {
            case PROFILE_VIEW   -> COOLDOWN_PROFILE_VIEW;
            case WHATSAPP_CLICK, PHONE_CLICK -> COOLDOWN_CLICK;
        };
    }

    /**
     * IP adresini SHA-256 ile hash'ler.
     * Aynı IP her zaman aynı hash'i üretir (spam kontrolü için gerekli),
     * ama orijinal IP geri üretilemez (KVKK/GDPR uyumu).
     */
    private String hashIp(String rawIp) {
        if (rawIp == null || rawIp.isBlank()) return "unknown";
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(rawIp.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(bytes);
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 her JVM'de zorunlu — bu branch'e asla girilmez
            return "hash-error";
        }
    }
}