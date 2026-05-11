package com.platform.repository;

import com.platform.entity.City;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CityRepository extends JpaRepository<City, Long> {

    // ============ Public ============
    List<City> findByActiveTrue();

    List<City> findByNameAndActiveTrue(String name);

    // ============ Admin ============

    // Duplicate kontrolü (create için)
    boolean existsByNameAndDistrict(String name, String district);

    // Duplicate kontrolü (update için — kendisini sayma)
    boolean existsByNameAndDistrictAndIdNot(String name, String district, Long id);

    // Admin liste — alfabetik sıralı
    List<City> findAllByOrderByNameAscDistrictAsc();
}