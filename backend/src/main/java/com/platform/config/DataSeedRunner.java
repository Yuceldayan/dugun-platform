package com.platform.config;

import com.platform.entity.Category;
import com.platform.entity.City;
import com.platform.entity.User;
import com.platform.enums.CategoryType;
import com.platform.enums.UserRole;
import com.platform.repository.CategoryRepository;
import com.platform.repository.CityRepository;
import com.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

// Uygulama açılışında temel verileri seed eder.
// Idempotent: birden fazla başlatmada aynı kayıtları tekrar tekrar eklemez.
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeedRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final CityRepository cityRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedCategories();
        seedCities();
        seedFirstAdmin();
    }

    // ============================================================
    // 6 ANA KATEGORİ
    // ============================================================
    private void seedCategories() {
        if (categoryRepository.count() > 0) {
            log.info("Kategoriler mevcut, seed atlanıyor.");
            return;
        }

        List<Category> categories = List.of(
                makeCat(CategoryType.ARTIST,        "Sanatçı",       "mic"),
                makeCat(CategoryType.SALON,         "Düğün Salonu",  "building"),
                makeCat(CategoryType.HAIRDRESSER,   "Kuaför",        "scissors"),
                makeCat(CategoryType.PHOTOGRAPHER,  "Fotoğrafçı",    "camera"),
                makeCat(CategoryType.CHEF,          "Aşçı",          "utensils"),
                makeCat(CategoryType.ORGANIZATION,  "Organizasyon",  "star")
        );
        categoryRepository.saveAll(categories);
        log.info("6 kategori seed edildi.");
    }

    private Category makeCat(CategoryType type, String displayName, String icon) {
        Category c = new Category();
        c.setType(type);
        c.setDisplayName(displayName);
        c.setIconName(icon);
        c.setActive(true);
        return c;
    }

    // ============================================================
    // VAN / HAKKARİ / ŞIRNAK + İLÇELERİ
    // ============================================================
    private void seedCities() {
        if (cityRepository.count() > 0) {
            log.info("Şehirler mevcut, seed atlanıyor.");
            return;
        }

        // Van ve ilçeleri (13)
        List<String> vanDistricts = List.of(
                "İpekyolu", "Tuşba", "Bahçesaray", "Başkale", "Çaldıran",
                "Çatak", "Edremit", "Erciş", "Gevaş", "Gürpınar",
                "Muradiye", "Özalp", "Saray"
        );

        // Hakkari ve ilçeleri (5)
        List<String> hakkariDistricts = List.of(
                "Merkez", "Çukurca", "Şemdinli", "Yüksekova", "Derecik"
        );

        // Şırnak ve ilçeleri (7)
        List<String> sirnakDistricts = List.of(
                "Merkez", "Beytüşşebap", "Cizre", "Güçlükonak",
                "İdil", "Silopi", "Uludere"
        );

        vanDistricts.forEach(d -> cityRepository.save(makeCity("Van", d)));
        hakkariDistricts.forEach(d -> cityRepository.save(makeCity("Hakkari", d)));
        sirnakDistricts.forEach(d -> cityRepository.save(makeCity("Şırnak", d)));

        log.info("3 şehir + {} ilçe seed edildi.",
                vanDistricts.size() + hakkariDistricts.size() + sirnakDistricts.size());
    }

    private City makeCity(String name, String district) {
        City c = new City();
        c.setName(name);
        c.setDistrict(district);
        c.setActive(true);
        return c;
    }

    // ============================================================
    // İLK ADMIN
    // ============================================================
    private void seedFirstAdmin() {
        String adminEmail = "admin@platform.com";

        if (userRepository.existsByEmail(adminEmail)) {
            log.info("Admin kullanıcı mevcut, seed atlanıyor: {}", adminEmail);
            return;
        }

        User admin = new User();
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(UserRole.ADMIN);
        admin.setBusinessId(null);
        admin.setActive(true);
        userRepository.save(admin);

        log.warn("=================================================================");
        log.warn(" İlk ADMIN kullanıcı oluşturuldu");
        log.warn(" Email:  {}", adminEmail);
        log.warn(" Şifre:  admin123");
        log.warn(" *** PRODUCTION'A ÇIKMADAN ÖNCE DEĞİŞTİRİN! ***");
        log.warn("=================================================================");
    }
}