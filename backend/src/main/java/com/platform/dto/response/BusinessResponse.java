package com.platform.dto.response;

import com.platform.entity.Business;
import com.platform.enums.BusinessStatus;
import com.platform.enums.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BusinessResponse {

    private Long id;
    private String name;
    private CategoryType category;
    private String cityName;
    private String district;
    private String thumbnailUrl;   // Her zaman tam URL veya null
    private Integer minPrice;
    private Integer maxPrice;
    private String whatsapp;
    private BusinessStatus status;

    /**
     * storageBaseUrl: BusinessController'daki @Value ile gelen değer.
     * Örn: "http://localhost:8080/uploads" veya "https://yourdomain.com/uploads"
     *
     * thumbnailUrl DB'de 3 farklı biçimde gelebilir:
     *   1. null / boş                  → null döner
     *   2. "abc123.jpg"  (sadece isim) → baseUrl + "/" + filename
     *   3. "http://..." (zaten tam URL) → olduğu gibi döner (eski kayıtlar için)
     */
    public static BusinessResponse from(Business b, String storageBaseUrl) {
        BusinessResponse r = new BusinessResponse();
        r.setId(b.getId());
        r.setName(b.getName());
        r.setCategory(b.getCategory() != null ? b.getCategory().getType() : null);
        r.setCityName(b.getCity() != null ? b.getCity().getName() : null);
        r.setDistrict(b.getCity() != null ? b.getCity().getDistrict() : null);
        r.setThumbnailUrl(buildUrl(b.getThumbnailUrl(), storageBaseUrl));
        r.setMinPrice(b.getMinPrice());
        r.setMaxPrice(b.getMaxPrice());
        r.setWhatsapp(b.getWhatsapp());
        r.setStatus(b.getStatus());
        return r;
    }

    /**
     * Filename → tam URL dönüştürücü.
     * BusinessController.buildUrl() ile aynı mantık; static utility olarak burada da tutuyoruz
     * ki BusinessResponse kendi kendine yeterliolsun.
     */
    public static String buildUrl(String filename, String baseUrl) {
        if (filename == null || filename.isBlank()) return null;

        // Zaten tam URL ise dokunma (eski kayıtlara karşı güvenlik)
        if (filename.startsWith("http://") || filename.startsWith("https://")) {
            return filename;
        }

        if (baseUrl == null || baseUrl.isBlank()) return filename;

        String base = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
        return base + filename;
    }
}