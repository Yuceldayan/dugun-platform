package com.platform.config;

import com.fasterxml.jackson.databind.exc.InvalidFormatException;
import com.platform.dto.response.ErrorResponse;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.server.ResponseStatusException;

// Tüm controller'ların ortak hata yakalayıcısı.
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ============================================================
    // 1) @Valid validation hataları (BusinessCreateRequest, LoginRequest vs.)
    // ============================================================
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        FieldError fieldError = ex.getBindingResult().getFieldError();
        String field = (fieldError != null) ? fieldError.getField() : null;
        String message = (fieldError != null) ? fieldError.getDefaultMessage() : "Geçersiz veri";
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, field));
    }

    // ============================================================
    // 2) Service'ten fırlatılan ResponseStatusException'lar
    // ============================================================
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponse> handleResponseStatus(ResponseStatusException ex) {
        int status = ex.getStatusCode().value();
        String message = (ex.getReason() != null) ? ex.getReason() : "Hata oluştu";
        return ResponseEntity.status(status)
                .body(ErrorResponse.of(status, message));
    }

    // ============================================================
    // 3) @PreAuthorize yetki hataları
    // ============================================================
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ErrorResponse.of(403, "Bu işlem için yetkiniz yok"));
    }

    // ============================================================
    // 4) Dosya boyutu limiti aşıldı
    // ============================================================
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxSize(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(ErrorResponse.of(413, "Dosya boyutu çok büyük (max 100MB)"));
    }

    // ============================================================
    // 5) Geçersiz argüman — manuel fırlatılan (örn. service'te)
    // ============================================================
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArg(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, ex.getMessage()));
    }

    // ============================================================
    // BUG D — Query/path param tip uyumsuzluğu (örn. ?category=YOKBOYLE veya /businesses/abc)
    // ============================================================
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        String paramName = ex.getName();
        String requiredType = (ex.getRequiredType() != null) ? ex.getRequiredType().getSimpleName() : "tip";
        String message = String.format("Geçersiz '%s' değeri (beklenen: %s)", paramName, requiredType);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, paramName));
    }

    // ============================================================
    // BUG E — JSON body parse/format hatası (bozuk JSON, geçersiz enum, tip uyumsuz vs.)
    // ============================================================
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleNotReadable(HttpMessageNotReadableException ex) {
        Throwable cause = ex.getCause();
        String message = "İstek gövdesi geçersiz (JSON parse hatası)";
        String field = null;

        if (cause instanceof InvalidFormatException ife) {
            // Enum mismatch veya tip dönüşümü hatası
            if (ife.getPath() != null && !ife.getPath().isEmpty()) {
                field = ife.getPath().get(ife.getPath().size() - 1).getFieldName();
                message = String.format("'%s' alanı için geçersiz değer", field);
            }
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, field));
    }

    // ============================================================
    // BUG F — Zorunlu @RequestParam eksik (örn. ?status= boş)
    // ============================================================
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParam(MissingServletRequestParameterException ex) {
        String message = String.format("'%s' parametresi zorunlu", ex.getParameterName());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, ex.getParameterName()));
    }

    // ============================================================
    // BUG H — Multipart form-data zorunlu parça eksik (örn. file alanı yok)
    // ============================================================
    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ErrorResponse> handleMissingPart(MissingServletRequestPartException ex) {
        String message = String.format("'%s' alanı eksik (form-data)", ex.getRequestPartName());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, ex.getRequestPartName()));
    }

    // ============================================================
    // BUG G destek — @Validated method param'larında @Size/@NotBlank vs. ihlali
    // (Örn. MediaController title @Size(max=200))
    // ============================================================
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException ex) {
        var first = ex.getConstraintViolations().stream().findFirst();
        String message = first.map(v -> v.getMessage()).orElse("Geçersiz parametre");
        String field = first.map(v -> {
            String path = v.getPropertyPath().toString();
            int dot = path.lastIndexOf('.');
            return dot >= 0 ? path.substring(dot + 1) : path;
        }).orElse(null);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ErrorResponse.of(400, message, field));
    }

    // ============================================================
    // 6) Fallback — beklenmeyen her şey 500
    // ============================================================
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        log.error("Beklenmeyen hata", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ErrorResponse.of(500, "Sunucu hatası — lütfen tekrar deneyin"));
    }
}