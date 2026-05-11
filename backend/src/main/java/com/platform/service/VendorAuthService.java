package com.platform.service;

import com.platform.entity.User;
import com.platform.repository.MediaRepository;
import com.platform.repository.ServiceTypeRepository;
import com.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Vendor self-edit yetki kontrolleri.
// @Service("vendorAuth") → SpEL'de @vendorAuth.canX(...) olarak çağrılır.
@Service("vendorAuth")
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VendorAuthService {

    private final UserRepository userRepository;
    private final MediaRepository mediaRepository;
    private final ServiceTypeRepository serviceTypeRepository;

    // ============================================================
    // İşletme bazlı kontroller
    // ============================================================

    // Vendor verilen businessId'ye sahip mi?
    public boolean canEditBusiness(Authentication auth, Long businessId) {
        Long ownId = ownBusinessIdOf(auth);
        return ownId != null && ownId.equals(businessId);
    }

    // ============================================================
    // Alt kaynak bazlı kontroller (mediaId / serviceTypeId üzerinden businessId'ye bak)
    // ============================================================

    public boolean canDeleteMedia(Authentication auth, Long mediaId) {
        Long ownId = ownBusinessIdOf(auth);
        if (ownId == null) return false;

        return mediaRepository.findById(mediaId)
                .map(m -> ownId.equals(m.getBusiness().getId()))
                .orElse(false);
    }

    public boolean canDeleteServiceType(Authentication auth, Long serviceTypeId) {
        Long ownId = ownBusinessIdOf(auth);
        if (ownId == null) return false;

        return serviceTypeRepository.findById(serviceTypeId)
                .map(s -> ownId.equals(s.getBusiness().getId()))
                .orElse(false);
    }

    // ============================================================
    // HELPER — auth'tan vendor'ın kendi businessId'sini DB'den çek
    // ============================================================

    private Long ownBusinessIdOf(Authentication auth) {
        if (auth == null || auth.getName() == null) return null;
        return userRepository.findByEmail(auth.getName())
                .map(User::getBusinessId)
                .orElse(null);
    }
}