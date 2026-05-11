package com.platform.service;

import com.platform.dto.request.PriceInfoUpdateRequest;
import com.platform.entity.Business;
import com.platform.entity.PriceInfo;
import com.platform.repository.BusinessRepository;
import com.platform.repository.PriceInfoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

// Fiyat bilgisi yönetimi — upsert pattern (yarat veya güncelle).
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PriceInfoService {

    private final PriceInfoRepository priceInfoRepository;
    private final BusinessRepository businessRepository;

    public Optional<PriceInfo> getByBusinessId(Long businessId) {
        return priceInfoRepository.findByBusinessId(businessId);
    }

    @Transactional
    public PriceInfo upsert(Long businessId, PriceInfoUpdateRequest req) {
        // Var olan kaydı al, yoksa yenisini başlat
        PriceInfo priceInfo = priceInfoRepository.findByBusinessId(businessId)
                .orElseGet(() -> {
                    Business business = businessRepository.findById(businessId)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "İşletme bulunamadı: id=" + businessId));
                    PriceInfo p = new PriceInfo();
                    p.setBusiness(business);
                    p.setCurrency("TL");
                    return p;
                });

        // Tüm alanları uygula (null da olabilir — vendor "fiyat bilmiyorum" diyebilir)
        priceInfo.setWeddingMinPrice(req.getWeddingMinPrice());
        priceInfo.setWeddingMaxPrice(req.getWeddingMaxPrice());
        priceInfo.setEngagementMinPrice(req.getEngagementMinPrice());
        priceInfo.setEngagementMaxPrice(req.getEngagementMaxPrice());
        priceInfo.setEntertainmentMinPrice(req.getEntertainmentMinPrice());
        priceInfo.setEntertainmentMaxPrice(req.getEntertainmentMaxPrice());
        if (req.getCurrency() != null) {
            priceInfo.setCurrency(req.getCurrency());
        }
        priceInfo.setNotes(req.getNotes());

        return priceInfoRepository.save(priceInfo);
    }
}