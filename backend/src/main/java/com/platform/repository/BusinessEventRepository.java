package com.platform.repository;

import com.platform.entity.BusinessEvent;
import com.platform.enums.BusinessEventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BusinessEventRepository extends JpaRepository<BusinessEvent, Long> {

    // ── Spam kontrolü ────────────────────────────────────────────────────────
    // Belirtilen cooldown penceresi içinde aynı IP'den aynı business+event var mı?
    boolean existsByBusinessIdAndEventTypeAndIpHashAndCreatedAtAfter(
            Long businessId,
            BusinessEventType eventType,
            String ipHash,
            LocalDateTime after
    );

    // ── Toplam sayılar (tek işletme) ─────────────────────────────────────────
    long countByBusinessIdAndEventType(Long businessId, BusinessEventType eventType);

    // ── Zaman aralıklı toplam (tek işletme) ──────────────────────────────────
    long countByBusinessIdAndEventTypeAndCreatedAtBetween(
            Long businessId,
            BusinessEventType eventType,
            LocalDateTime from,
            LocalDateTime to
    );

    // ── Admin: tüm işletmeler için özet (toplam) ─────────────────────────────
    // Döner: [businessId, eventType, count]
    @Query("""
        SELECT e.business.id, e.eventType, COUNT(e)
        FROM BusinessEvent e
        GROUP BY e.business.id, e.eventType
        ORDER BY e.business.id
    """)
    List<Object[]> countGroupedByBusinessAndType();

    // ── Admin: son N gün için özet ────────────────────────────────────────────
    @Query("""
        SELECT e.business.id, e.eventType, COUNT(e)
        FROM BusinessEvent e
        WHERE e.createdAt >= :since
        GROUP BY e.business.id, e.eventType
        ORDER BY e.business.id
    """)
    List<Object[]> countGroupedByBusinessAndTypeSince(@Param("since") LocalDateTime since);

    // ── Tek işletme için günlük dağılım (grafik için) ────────────────────────
    // Döner: [date (LocalDate), eventType, count]
    @Query("""
        SELECT CAST(e.createdAt AS LocalDate), e.eventType, COUNT(e)
        FROM BusinessEvent e
        WHERE e.business.id = :businessId
          AND e.createdAt >= :since
        GROUP BY CAST(e.createdAt AS LocalDate), e.eventType
        ORDER BY CAST(e.createdAt AS LocalDate)
    """)
    List<Object[]> dailyCountsByBusiness(
            @Param("businessId") Long businessId,
            @Param("since") LocalDateTime since
    );

    // ── Temizlik: eski event'leri sil (scheduled job için) ───────────────────
    void deleteByCreatedAtBefore(LocalDateTime cutoff);
}