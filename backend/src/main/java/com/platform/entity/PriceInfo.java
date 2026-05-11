package com.platform.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "price_info")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PriceInfo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false, unique = true)
    private Business business;

    // Düğün fiyatları
    @Column(name = "wedding_min_price")
    private Integer weddingMinPrice;
    @Column(name = "wedding_max_price")
    private Integer weddingMaxPrice;

    // Nişan fiyatları
    @Column(name = "engagement_min_price")
    private Integer engagementMinPrice;
    @Column(name = "engagement_max_price")
    private Integer engagementMaxPrice;

    // Eğlence fiyatları
    @Column(name = "entertainment_min_price")
    private Integer entertainmentMinPrice;
    @Column(name = "entertainment_max_price")
    private Integer entertainmentMaxPrice;

    @Column(length = 10)
    private String currency = "TL";

    @Column(length = 500)
    private String notes;              // "Mesafeye göre değişir" gibi notlar
}