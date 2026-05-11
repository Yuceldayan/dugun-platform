package com.platform.dto.request;

import com.platform.enums.AvailabilityStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

// Müsaitlik güncelleme — durum + dolu günler listesi.
@Data
public class AvailabilityUpdateRequest {

    @NotNull(message = "Durum zorunlu (AVAILABLE / BUSY / FULL)")
    private AvailabilityStatus status;

    // null gelirse "değiştirme"; boş liste gelirse "tüm dolu günleri sil"
    private List<LocalDate> busyDates;
}