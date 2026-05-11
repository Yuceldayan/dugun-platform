package com.platform.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// Standart hata yanıtı — Doküman 3.4 formatı.
// JsonInclude.NON_NULL: null alanlar JSON'a yazılmaz (örn. field yoksa görünmez).
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    private int status;
    private String message;
    private String field;            // sadece validasyon hatalarında dolu
    private LocalDateTime timestamp;

    public static ErrorResponse of(int status, String message) {
        return new ErrorResponse(status, message, null, LocalDateTime.now());
    }

    public static ErrorResponse of(int status, String message, String field) {
        return new ErrorResponse(status, message, field, LocalDateTime.now());
    }
}