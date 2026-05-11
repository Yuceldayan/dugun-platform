package com.platform.controller;

import com.platform.dto.request.LoginRequest;
import com.platform.dto.request.RegisterRequest;
import com.platform.dto.response.AuthResponse;
import com.platform.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // POST /api/auth/login
    // Body: { "email": "...", "password": "..." }
    // Response: { "token": "...", "role": "ADMIN", ... }
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // POST /api/auth/register
    // Vendor self-register.
    // Yeni Business + User oluşturur, token döner.
    // Business PASSIVE olarak başlar; admin onayından sonra yayınlanır.
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }
}