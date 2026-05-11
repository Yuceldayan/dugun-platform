package com.platform.repository;

import com.platform.entity.Availability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AvailabilityRepository extends JpaRepository<Availability, Long> {

    // Bir işletmenin müsaitlik kaydı (OneToOne, tek sonuç)
    Optional<Availability> findByBusinessId(Long businessId);

    // Müsaitlik kaydı oluşturulmuş mu?
    boolean existsByBusinessId(Long businessId);
}