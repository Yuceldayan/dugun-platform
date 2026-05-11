package com.platform.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Tek işletme için analytics özeti.
 * Admin listesi ve işletme detay endpoint'inde kullanılır.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsResponse {

    private Long businessId;
    private String businessName;   // Admin listesinde işletme adını da göster

    // Toplam (tüm zamanlar)
    private long totalProfileViews;
    private long totalWhatsappClicks;
    private long totalPhoneClicks;

    // Son 30 gün
    private long last30dProfileViews;
    private long last30dWhatsappClicks;
    private long last30dPhoneClicks;

    // Son 7 gün
    private long last7dProfileViews;
    private long last7dWhatsappClicks;
    private long last7dPhoneClicks;
}