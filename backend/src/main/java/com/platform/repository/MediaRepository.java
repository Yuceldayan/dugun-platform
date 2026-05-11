package com.platform.repository;

import com.platform.entity.Media;
import com.platform.enums.MediaType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MediaRepository extends JpaRepository<Media, Long> {

    // Bir işletmenin tüm medyaları (galeri sırasına göre)
    List<Media> findByBusinessIdOrderByDisplayOrderAsc(Long businessId);

    // Sadece foto VEYA sadece video
    List<Media> findByBusinessIdAndType(Long businessId, MediaType type);

    // Eksik profil kontrolü için — videosu var mı?
    long countByBusinessIdAndType(Long businessId, MediaType type);
}