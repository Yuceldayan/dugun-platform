package com.platform.service;

import com.platform.dto.response.DashboardStatsResponse;
import com.platform.dto.response.IncompleteProfileResponse;
import com.platform.entity.Business;
import com.platform.entity.User;
import com.platform.enums.BusinessStatus;
import com.platform.enums.CategoryType;
import com.platform.enums.MediaType;
import com.platform.enums.UserRole;
import com.platform.repository.BusinessRepository;
import com.platform.repository.MediaRepository;
import com.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// Admin dashboard + eksik profil tespiti + vendor listesi.
// NOT: findAll() kullanıyoruz — büyük DB'lerde aggregate SQL'e geçmek lazım, MVP için yeterli.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final MediaRepository mediaRepository;

    // ============================================================
    // DASHBOARD
    // ============================================================
    public DashboardStatsResponse getDashboardStats() {
        List<Business> all = businessRepository.findAll();

        long total = all.size();
        long active = countByStatus(all, BusinessStatus.ACTIVE);
        long passive = countByStatus(all, BusinessStatus.PASSIVE);
        long featured = countByStatus(all, BusinessStatus.FEATURED);

        // Kategori dağılımı — tüm enum değerleri 0 ile başlasın, sonra say
        Map<CategoryType, Long> byCategory = new EnumMap<>(CategoryType.class);
        for (CategoryType type : CategoryType.values()) {
            byCategory.put(type, 0L);
        }
        all.stream()
                .filter(b -> b.getCategory() != null)
                .forEach(b -> byCategory.merge(
                        b.getCategory().getType(), 1L, Long::sum));

        // Şehir dağılımı — sadece var olan şehirler döner
        Map<String, Long> byCity = all.stream()
                .filter(b -> b.getCity() != null)
                .collect(Collectors.groupingBy(
                        b -> b.getCity().getName(),
                        Collectors.counting()));

        long vendors = userRepository.findByRole(UserRole.VENDOR).size();
        long incomplete = countIncomplete(all);

        return new DashboardStatsResponse(
                total, active, passive, featured,
                vendors, incomplete,
                byCategory, byCity);
    }

    // ============================================================
    // EKSİK PROFİLLER (Doküman 1.2 — yayınlanmaz kuralı)
    // ============================================================
    public List<IncompleteProfileResponse> getIncompleteProfiles() {
        List<IncompleteProfileResponse> result = new ArrayList<>();
        for (Business b : businessRepository.findAll()) {
            List<String> missing = findMissingFields(b);
            if (!missing.isEmpty()) {
                result.add(IncompleteProfileResponse.of(b, missing));
            }
        }
        return result;
    }

    private long countIncomplete(List<Business> businesses) {
        return businesses.stream()
                .filter(b -> !findMissingFields(b).isEmpty())
                .count();
    }

    // Bir işletmenin eksik alanlarını listeler
    private List<String> findMissingFields(Business b) {
        List<String> missing = new ArrayList<>();

        if (isBlank(b.getDescription())) {
            missing.add("açıklama");
        }
        if (isBlank(b.getPhone()) && isBlank(b.getWhatsapp())) {
            missing.add("telefon");
        }
        if (isBlank(b.getThumbnailUrl())) {
            missing.add("görsel");
        }

        // Sanatçı ve fotoğrafçı için video zorunlu (Doküman 1.2)
        if (b.getCategory() != null) {
            CategoryType type = b.getCategory().getType();
            if (type == CategoryType.ARTIST || type == CategoryType.PHOTOGRAPHER) {
                long videoCount = mediaRepository.countByBusinessIdAndType(
                        b.getId(), MediaType.VIDEO);
                if (videoCount == 0) {
                    missing.add("video");
                }
            }
        }

        return missing;
    }

    // ============================================================
    // VENDOR LİSTESİ
    // ============================================================
    public List<User> getAllVendors() {
        return userRepository.findByRole(UserRole.VENDOR);
    }

    // ============================================================
    // HELPER
    // ============================================================
    private long countByStatus(List<Business> list, BusinessStatus status) {
        return list.stream().filter(b -> b.getStatus() == status).count();
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}