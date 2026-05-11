package com.platform.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Dosya depolama servisi.
 *
 * Sorumluluk: fiziksel dosyayı diske yaz / sil. URL üretme bu sınıfın işi değil.
 * MediaService, dönen filename'i DB'ye kaydeder; URL'i runtime'da base-url + filename
 * ile oluşturur (domain değişse DB güncellenmez).
 *
 * LOCAL DEV  : app.storage.upload-dir=./uploads   (proje kökü, .gitignore'da)
 * PRODUCTION : app.storage.upload-dir=/var/data/uploads  (named volume / persistent disk)
 *
 * Faz 2 notu: Bu sınıfı S3StorageService ile değiştirmek yeterli olacak;
 *             MediaController ve MediaService'e dokunmaya gerek kalmaz.
 */
@Slf4j
@Service
public class FileStorageService {

    private final Path storageRoot;

    public FileStorageService(
            @Value("${app.storage.upload-dir:./uploads}") String uploadDir) {

        this.storageRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        init();
    }

    /**
     * Uygulaması başladığında klasörü oluştur.
     * Production'da volume zaten mount edilmiş olur ama güvenli olmak için yine de çalıştırılır.
     */
    private void init() {
        try {
            Files.createDirectories(storageRoot);
            log.info("FileStorageService başlatıldı. Depolama dizini: {}", storageRoot);
        } catch (IOException e) {
            throw new IllegalStateException(
                    "Depolama dizini oluşturulamadı: " + storageRoot, e);
        }
    }

    /**
     * Dosyayı diske kaydeder.
     *
     * @param file yüklenecek dosya
     * @return kaydedilen benzersiz dosya adı (örn. "a1b2c3d4-uuid.jpg")
     *         Bu değer DB'ye yazılır; tam URL MediaController'da üretilir.
     */
    public String store(MultipartFile file) {
        String original = file.getOriginalFilename();
        if (original == null || original.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dosya adı boş");
        }

        // Güvenlik: path traversal saldırısını önle
        String sanitized = Paths.get(original).getFileName().toString();
        String ext = extractExtension(sanitized);
        String uniqueName = UUID.randomUUID() + ext;

        try {
            Path target = storageRoot.resolve(uniqueName);
            // REPLACE_EXISTING: teorik UUID çakışmasına karşı güvenli
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            log.debug("Dosya kaydedildi: {}", target);
            return uniqueName; // sadece dosya adı — URL değil
        } catch (IOException e) {
            log.error("Dosya kaydedilemedi: {}", uniqueName, e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Dosya kaydedilemedi: " + e.getMessage());
        }
    }

    /**
     * Dosyayı diskten siler. Bulunamazsa sessizce geçer (idempotent).
     *
     * @param filename DB'de saklanan dosya adı (URL değil)
     */
    public void delete(String filename) {
        if (filename == null || filename.isBlank()) {
            return;
        }
        try {
            // Güvenlik: path traversal kontrolü
            Path target = storageRoot.resolve(
                    Paths.get(filename).getFileName().toString()
            ).normalize();

            if (!target.startsWith(storageRoot)) {
                log.warn("Güvenlik ihlali: storageRoot dışı silme denemesi: {}", filename);
                return;
            }

            boolean deleted = Files.deleteIfExists(target);
            if (deleted) {
                log.debug("Dosya silindi: {}", target);
            } else {
                log.warn("Silinecek dosya bulunamadı: {}", target);
            }
        } catch (IOException e) {
            // Silme hatası kritik değil; loglayıp devam et
            log.error("Dosya silinemedi: {}", filename, e);
        }
    }

    // ============================================================
    // PRIVATE HELPERS
    // ============================================================

    private String extractExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        return (dot > 0 && dot < filename.length() - 1)
                ? filename.substring(dot).toLowerCase()
                : "";
    }
}