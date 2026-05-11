package com.platform.entity;

import com.platform.enums.BusinessEventType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * İşletme bazlı analitik event kaydı.
 *
 * Her profil görüntüleme, WhatsApp click ve telefon click buraya yazılır.
 * IP + eventType + businessId kombinasyonu ile spam koruması yapılır:
 * aynı IP aynı business için aynı event tipini COOLDOWN_MINUTES içinde
 * tekrar sayamaz.
 *
 * Tablo büyüyünce eski kayıtları silmek için scheduled job eklenebilir (Faz 2).
 */
@Entity
@Table(
    name = "business_events",
    indexes = {
        // Analytics sorguları için: businessId + eventType + createdAt
        @Index(name = "idx_be_business_type_created",
               columnList = "business_id, event_type, created_at"),
        // Spam kontrolü için: businessId + eventType + ipHash + createdAt
        @Index(name = "idx_be_spam_check",
               columnList = "business_id, event_type, ip_hash, created_at")
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BusinessEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 30)
    private BusinessEventType eventType;

    /**
     * IP adresi doğrudan saklanmaz (GDPR/KVKK).
     * SHA-256 hash'i saklanır: orijinal IP geri üretilemez.
     */
    @Column(name = "ip_hash", nullable = false, length = 64)
    private String ipHash;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}