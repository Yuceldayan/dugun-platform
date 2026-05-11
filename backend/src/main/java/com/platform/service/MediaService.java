package com.platform.service;

import com.platform.entity.Business;
import com.platform.entity.Media;
import com.platform.enums.MediaType;
import com.platform.repository.BusinessRepository;
import com.platform.repository.MediaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Foto/video DB yönetimi.
 *
 * Değişiklikler:
 *  - add() artık url parametresi olarak dosya adını (filename) alıyor, tam URL değil.
 *  - getFilenameById() eklendi: silme öncesi controller'ın dosya adını alması için.
 *
 * Fiziksel depolama bu sınıfın sorumluluğu değil → FileStorageService.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MediaService {

    private final MediaRepository mediaRepository;
    private final BusinessRepository businessRepository;

    // ====== OKUMA ======

    public List<Media> getByBusinessId(Long businessId) {
        return mediaRepository.findByBusinessIdOrderByDisplayOrderAsc(businessId);
    }

    public List<Media> getByBusinessIdAndType(Long businessId, MediaType type) {
        return mediaRepository.findByBusinessIdAndType(businessId, type);
    }

    // Eksik profil tespiti için — videosu var mı?
    public long countVideosOf(Long businessId) {
        return mediaRepository.countByBusinessIdAndType(businessId, MediaType.VIDEO);
    }

    /**
     * Silme işleminden ÖNCE fiziksel dosya adını al.
     * Controller önce bunu çağırır, sonra DB kaydını siler.
     *
     * @throws ResponseStatusException 404 — media bulunamazsa
     */
    public String getFilenameById(Long mediaId) {
        return mediaRepository.findById(mediaId)
                .map(Media::getUrl) // DB'de artık filename tutuluyor
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Media bulunamadı: id=" + mediaId));
    }

    // ====== YAZMA ======

    /**
     * @param filename FileStorageService.store() tarafından döndürülen dosya adı.
     *                 Örn: "3f2504e0-4f89-11d3-9a0c.jpg"
     *                 Tam URL değil — URL runtime'da üretilir.
     */
    @Transactional
    public Media add(Long businessId, MediaType type, String filename, String title) {
        Business business = loadBusiness(businessId);

        Media media = new Media();
        media.setBusiness(business);
        media.setType(type);
        media.setUrl(filename);   // sadece dosya adı
        media.setTitle(title);
        media.setDisplayOrder(0);

        return mediaRepository.save(media);
    }

    @Transactional
    public void delete(Long mediaId) {
        Media media = mediaRepository.findById(mediaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Media bulunamadı: id=" + mediaId));
        mediaRepository.delete(media);
    }

    // Galeri sıralamasını güncelle
    @Transactional
    public Media updateOrder(Long mediaId, int newOrder) {
        Media media = mediaRepository.findById(mediaId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Media bulunamadı: id=" + mediaId));
        media.setDisplayOrder(newOrder);
        return mediaRepository.save(media);
    }

    // ====== HELPER ======

    private Business loadBusiness(Long businessId) {
        return businessRepository.findById(businessId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "İşletme bulunamadı: id=" + businessId));
    }
}