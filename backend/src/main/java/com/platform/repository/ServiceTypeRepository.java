package com.platform.repository;

import com.platform.entity.ServiceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceTypeRepository extends JpaRepository<ServiceType, Long> {

    // Bir işletmenin hizmet türleri (sıralı)
    List<ServiceType> findByBusinessIdOrderByDisplayOrderAsc(Long businessId);

    // Toplu silme (vendor "tüm hizmetlerimi sıfırla" derse)
    void deleteByBusinessId(Long businessId);
}