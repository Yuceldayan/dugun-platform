package com.platform.service;

import com.platform.entity.Business;
import com.platform.entity.Category;
import com.platform.entity.City;
import com.platform.enums.BusinessStatus;
import com.platform.enums.CategoryType;
import com.platform.repository.BusinessRepository;
import com.platform.repository.CategoryRepository;
import com.platform.repository.CityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// İşletme CRUD + validation + status yönetimi.
// Public listelerde hem ACTIVE hem FEATURED işletmeler görünür.
// Sadece PASSIVE olanlar gizlenir.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final CategoryRepository categoryRepository;
    private final CityRepository cityRepository;

    // Public listelerde gözükecek statuslar
    private static final List<BusinessStatus> PUBLIC_STATUSES =
            List.of(BusinessStatus.ACTIVE, BusinessStatus.FEATURED);

    // ============================================================
    // OKUMA (READ)
    // ============================================================

    public Business getById(Long id) {
        return businessRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "İşletme bulunamadı: id=" + id));
    }

    // Sayfalı public liste (ana sayfa, liste sayfaları) — ACTIVE + FEATURED
    public Page<Business> getActive(Pageable pageable) {
        return businessRepository.findByStatusIn(PUBLIC_STATUSES, pageable);
    }

    // Admin paneli için: tüm statuslar (PASSIVE/ACTIVE/FEATURED) dahil sayfalı liste
    public Page<Business> getAllPaged(Pageable pageable) {
        return businessRepository.findAll(pageable);
    }

    // Kategori filtresi (örn. /sanatcilar) — ACTIVE + FEATURED
    public Page<Business> getByCategory(CategoryType type, Pageable pageable) {
        Category category = loadCategory(type);
        return businessRepository.findByCategoryAndStatusIn(
                category, PUBLIC_STATUSES, pageable);
    }

    // Kategori + şehir filtresi — ACTIVE + FEATURED
    public Page<Business> getByCategoryAndCity(CategoryType type, Long cityId, Pageable pageable) {
        Category category = loadCategory(type);
        City city = loadCity(cityId);
        return businessRepository.findByCategoryAndCityAndStatusIn(
                category, city, PUBLIC_STATUSES, pageable);
    }

    // Öne çıkanlar (admin tarafından FEATURED işaretlenmiş)
    public List<Business> getFeatured() {
        return businessRepository.findByStatusOrderByUpdatedAtDesc(BusinessStatus.FEATURED);
    }

    // ============================================================
    // YAZMA (WRITE)
    // ============================================================

    @Transactional
    public Business save(Business business) {
        if (business.getId() == null && business.getStatus() == null) {
            business.setStatus(BusinessStatus.PASSIVE);
        }
        return businessRepository.save(business);
    }

    @Transactional
    public Business changeStatus(Long id, BusinessStatus newStatus) {
        Business business = getById(id);

        if (newStatus == BusinessStatus.ACTIVE || newStatus == BusinessStatus.FEATURED) {
            validateForPublish(business);
        }

        business.setStatus(newStatus);
        return businessRepository.save(business);
    }

    @Transactional
    public void delete(Long id) {
        Business business = getById(id);
        businessRepository.delete(business);
    }

    // ============================================================
    // İSTATİSTİK
    // ============================================================

    public long countByStatus(BusinessStatus status) {
        return businessRepository.countByStatus(status);
    }

    // ============================================================
    // VALİDASYON
    // ============================================================

    private void validateForPublish(Business b) {
        if (isBlank(b.getDescription())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Açıklama eksik — yayınlanamaz");
        }
        if (isBlank(b.getPhone()) && isBlank(b.getWhatsapp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Telefon veya WhatsApp eksik — yayınlanamaz");
        }
        if (isBlank(b.getThumbnailUrl())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Görsel eksik — yayınlanamaz");
        }
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    // ============================================================
    // HELPER
    // ============================================================

    private Category loadCategory(CategoryType type) {
        return categoryRepository.findByType(type)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Kategori bulunamadı: " + type));
    }

    private City loadCity(Long cityId) {
        return cityRepository.findById(cityId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Şehir bulunamadı: id=" + cityId));
    }
}