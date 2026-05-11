package com.platform.entity;

import com.platform.enums.BusinessStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// İşletme tablosu — projenin merkez entity'si.
// Yan ilişkiler (Media, PriceInfo, ServiceType, Availability) sonraki chunk'ta eklenecek.
@Entity
@Table(name = "businesses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Business {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ---------- Temel Bilgiler ----------
    @Column(nullable = false, length = 100)
    private String name;            // İşletme adı

    @Column(length = 2000)
    private String description;     // 2-3 cümle açıklama (zorunlu, validasyon service'te)

    @Column(length = 20)
    private String phone;           // Telefon

    @Column(length = 20)
    private String whatsapp;        // WhatsApp numarası (yoksa phone ile aynı)

    @Column(length = 100)
    private String email;           // Opsiyonel

    @Column(name = "thumbnail_url", length = 500)
    private String thumbnailUrl;    // Kartta gösterilecek ana görsel

    // ---------- Fiyat ----------
    @Column(name = "min_price")
    private Integer minPrice;       // TL — min fiyat aralığı

    @Column(name = "max_price")
    private Integer maxPrice;       // TL — max fiyat aralığı

    // ---------- Durum ----------
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BusinessStatus status = BusinessStatus.PASSIVE;
    // Yeni eklenen işletme PASSIVE olarak başlar; admin onaylayınca ACTIVE.

    // ---------- İlişkiler ----------
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id", nullable = false)
    private City city;

    // ---------- Tarih Damgaları ----------
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // JPA hook'ları — kayıt oluşurken/güncellenirken otomatik tarih atar
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = BusinessStatus.PASSIVE;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}