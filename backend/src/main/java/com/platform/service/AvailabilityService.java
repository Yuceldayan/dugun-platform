package com.platform.service;

import com.platform.entity.Availability;
import com.platform.entity.Business;
import com.platform.enums.AvailabilityStatus;
import com.platform.repository.AvailabilityRepository;
import com.platform.repository.BusinessRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

// Müsaitlik durumu + dolu gün yönetimi.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AvailabilityService {

    private final AvailabilityRepository availabilityRepository;
    private final BusinessRepository businessRepository;

    // Müsaitlik kaydını getir (yoksa default'la oluştur)
    @Transactional
    public Availability getOrCreate(Long businessId) {
        return availabilityRepository.findByBusinessId(businessId)
                .orElseGet(() -> createDefault(businessId));
    }

    // Genel durumu güncelle (AVAILABLE / BUSY / FULL)
    @Transactional
    public Availability setStatus(Long businessId, AvailabilityStatus status) {
        Availability availability = getOrCreate(businessId);
        availability.setStatus(status);
        return availabilityRepository.save(availability);
    }

    // Bir dolu gün ekle (zaten varsa tekrar eklenmez)
    @Transactional
    public Availability addBusyDate(Long businessId, LocalDate date) {
        Availability availability = getOrCreate(businessId);
        if (!availability.getBusyDates().contains(date)) {
            availability.getBusyDates().add(date);
        }
        return availabilityRepository.save(availability);
    }

    // Bir dolu günü sil
    @Transactional
    public Availability removeBusyDate(Long businessId, LocalDate date) {
        Availability availability = getOrCreate(businessId);
        availability.getBusyDates().remove(date);
        return availabilityRepository.save(availability);
    }

    // Dolu gün listesini topluca değiştir (vendor takvim widget'ı için)
    @Transactional
    public Availability setBusyDates(Long businessId, List<LocalDate> dates) {
        Availability availability = getOrCreate(businessId);
        availability.getBusyDates().clear();
        availability.getBusyDates().addAll(dates);
        return availabilityRepository.save(availability);
    }

    // ====== HELPER ======

    private Availability createDefault(Long businessId) {
        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "İşletme bulunamadı: id=" + businessId));
        Availability availability = new Availability();
        availability.setBusiness(business);
        availability.setStatus(AvailabilityStatus.AVAILABLE);
        availability.setBusyDates(new ArrayList<>());
        return availabilityRepository.save(availability);
    }
}