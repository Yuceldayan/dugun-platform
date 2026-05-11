package com.platform.entity;

import com.platform.enums.AvailabilityStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "availability")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Availability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "business_id", nullable = false, unique = true)
    private Business business;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private AvailabilityStatus status = AvailabilityStatus.AVAILABLE;

    // Dolu gün listesi → Hibernate 'availability_busy_dates' tablosu oluşturur
    @ElementCollection
    @CollectionTable(
        name = "availability_busy_dates",
        joinColumns = @JoinColumn(name = "availability_id")
    )
    @Column(name = "busy_date")
    private List<LocalDate> busyDates = new ArrayList<>();

    @Column(name = "last_updated", nullable = false)
    private LocalDateTime lastUpdated;

    // Hem oluşturma hem güncellemede tarih damgası
    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.lastUpdated = LocalDateTime.now();
    }
}