package com.platform.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Login isteği — email + şifre.
@Data
public class LoginRequest {

    @NotBlank(message = "Email zorunlu")
    @Email(message = "Geçerli bir email girin")
    private String email;

    @NotBlank(message = "Şifre zorunlu")
    @Size(min = 6, max = 100, message = "Şifre en az 6 karakter olmalı")
    private String password;
}