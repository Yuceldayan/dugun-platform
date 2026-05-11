package com.platform.enums;

// Müsaitlik durumu (vendor panelden değişir)
public enum AvailabilityStatus {
    AVAILABLE,  // Yeşil — yeni iş alabilir
    BUSY,       // Sarı  — yoğun
    FULL        // Kırmızı — yeni iş almıyor
}