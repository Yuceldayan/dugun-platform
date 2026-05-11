package com.platform.dto.response;

import com.platform.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Login yanıtı — Doküman 3.4'teki AuthResponse formatı.
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;        // JWT — frontend her istekte Authorization header'ında gönderir
    private UserRole role;       // ADMIN veya VENDOR
    private String email;
    private Long userId;
    private Long businessId;     // vendor için dolu, admin'de null
    private long expiresIn;      // saniye cinsinden — frontend timer için kullanır
}