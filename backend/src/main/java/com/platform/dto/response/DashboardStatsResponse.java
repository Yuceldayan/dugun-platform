package com.platform.dto.response;

import com.platform.enums.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

// Admin dashboard için özet istatistikler.
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    // İşletme sayıları
    private long totalBusinesses;
    private long activeBusinesses;
    private long passiveBusinesses;
    private long featuredBusinesses;

    // Vendor sayısı
    private long totalVendors;

    // Eksik profil sayısı — admin'e "X profil tamamlanmamış" rozeti
    private long incompleteProfileCount;

    // Kategori bazlı dağılım: { ARTIST: 12, SALON: 8, HAIRDRESSER: 0, ... }
    private Map<CategoryType, Long> businessesByCategory;

    // Şehir bazlı dağılım: { "Van": 15, "Hakkari": 8, "Şırnak": 5 }
    private Map<String, Long> businessesByCity;
}