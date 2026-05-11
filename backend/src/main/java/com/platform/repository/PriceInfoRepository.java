package com.platform.repository;

import com.platform.entity.PriceInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PriceInfoRepository extends JpaRepository<PriceInfo, Long> {

    // Bir işletmenin fiyat bilgisi (OneToOne, tek sonuç döner)
    Optional<PriceInfo> findByBusinessId(Long businessId);

    // Fiyat bilgisi var mı? (eksik profil kontrolü)
    boolean existsByBusinessId(Long businessId);
}