package com.platform.repository;

import com.platform.entity.Business;
import com.platform.entity.Category;
import com.platform.entity.City;
import com.platform.enums.BusinessStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface BusinessRepository extends JpaRepository<Business, Long> {

    // ─── Tek statusa göre (eski metotlar) ───────────────────────

    Page<Business> findByStatus(BusinessStatus status, Pageable pageable);

    Page<Business> findByCategoryAndStatus(
            Category category, BusinessStatus status, Pageable pageable);

    Page<Business> findByCategoryAndCityAndStatus(
            Category category, City city, BusinessStatus status, Pageable pageable);

    List<Business> findByStatusOrderByUpdatedAtDesc(BusinessStatus status);

    long countByStatus(BusinessStatus status);

    // ─── Çoklu statusa göre (public listelerde ACTIVE+FEATURED için) ───

    Page<Business> findByStatusIn(
            Collection<BusinessStatus> statuses, Pageable pageable);

    Page<Business> findByCategoryAndStatusIn(
            Category category, Collection<BusinessStatus> statuses, Pageable pageable);

    Page<Business> findByCategoryAndCityAndStatusIn(
            Category category, City city, Collection<BusinessStatus> statuses, Pageable pageable);

    // ─── Şehir/ilçe yönetimi için (YENİ) ───

    // CityService.delete() bu kontrolü kullanıyor:
    // Bir city'ye bağlı kaç işletme var → varsa silmeyi engelle
    long countByCityId(Long cityId);
}