package com.platform.service;

import com.platform.dto.request.LoginRequest;
import com.platform.dto.request.RegisterRequest;
import com.platform.dto.response.AuthResponse;
import com.platform.entity.Business;
import com.platform.entity.Category;
import com.platform.entity.City;
import com.platform.entity.User;
import com.platform.enums.BusinessStatus;
import com.platform.enums.UserRole;
import com.platform.repository.BusinessRepository;
import com.platform.repository.CategoryRepository;
import com.platform.repository.CityRepository;
import com.platform.repository.UserRepository;
import com.platform.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

// Login + Vendor self-register.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final CategoryRepository categoryRepository;
    private final CityRepository cityRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // ============================================================
    // LOGIN
    // ============================================================
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Email veya şifre hatalı"));

        if (!user.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Hesap pasif durumda");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Email veya şifre hatalı");
        }

        return buildAuthResponse(user);
    }

    // ============================================================
    // REGISTER (vendor + business birlikte oluşturulur)
    // ============================================================
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // 1) Email çakışması var mı?
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Bu email zaten kayıtlı");
        }

        // 2) Telefon veya WhatsApp zorunlu (Doküman 1.2)
        if (isBlank(request.getPhone()) && isBlank(request.getWhatsapp())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Telefon veya WhatsApp en az biri zorunlu");
        }

        // 3) Kategori ve şehir referanslarını yükle
        Category category = categoryRepository.findByType(request.getCategory())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Kategori bulunamadı: " + request.getCategory()));

        City city = cityRepository.findById(request.getCityId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Şehir bulunamadı: id=" + request.getCityId()));

        // 4) Business oluştur — PASSIVE olarak başlar, admin onayı bekler
        Business business = new Business();
        business.setName(request.getBusinessName());
        business.setDescription(request.getDescription());
        business.setPhone(request.getPhone());
        business.setWhatsapp(request.getWhatsapp());
        business.setCategory(category);
        business.setCity(city);
        business.setStatus(BusinessStatus.PASSIVE);
        business = businessRepository.save(business);

        // 5) User oluştur — VENDOR rolü, yeni business'a bağlı
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(UserRole.VENDOR);
        user.setBusinessId(business.getId());
        user.setActive(true);
        user = userRepository.save(user);

        // 6) Hemen login olmuş gibi davran — token dön
        return buildAuthResponse(user);
    }

    // ============================================================
    // HELPER
    // ============================================================
    private AuthResponse buildAuthResponse(User user) {
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(
                token,
                user.getRole(),
                user.getEmail(),
                user.getId(),
                user.getBusinessId(),
                jwtUtil.getExpirationMs() / 1000
        );
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}