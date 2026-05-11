package com.platform.controller;

import com.platform.dto.response.MediaResponse;
import com.platform.entity.Media;
import com.platform.enums.MediaType;
import com.platform.service.FileStorageService;
import com.platform.service.MediaService;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/media")
@Validated
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;
    private final FileStorageService fileStorageService;

    @Value("${app.storage.base-url:http://localhost:8080/uploads}")
    private String storageBaseUrl;

    @GetMapping("/business/{businessId}")
    public List<MediaResponse> listByBusiness(@PathVariable Long businessId) {
        return mediaService.getByBusinessId(businessId).stream()
                .map(media -> MediaResponse.from(media, buildUrl(media.getUrl())))
                .toList();
    }

    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canEditBusiness(authentication, #businessId)")
    @PostMapping("/upload")
    @ResponseStatus(HttpStatus.CREATED)
    public MediaResponse upload(
            @RequestParam Long businessId,
            @RequestParam MediaType type,
            @RequestParam(required = false) @Size(max = 200) String title,
            @RequestParam("file") MultipartFile file
    ) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dosya boş");
        }

        validateFile(file, type);

        String filename = fileStorageService.store(file);

        Media media = mediaService.add(businessId, type, filename, title);

        return MediaResponse.from(media, buildUrl(filename));
    }

    @PreAuthorize("hasRole('ADMIN') or @vendorAuth.canDeleteMedia(authentication, #id)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        String filename = mediaService.getFilenameById(id);

        fileStorageService.delete(filename);
        mediaService.delete(id);
    }

    private void validateFile(MultipartFile file, MediaType type) {
        long maxSize = type == MediaType.PHOTO
                ? 5 * 1024 * 1024L
                : 100 * 1024 * 1024L;

        if (file.getSize() > maxSize) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    type == MediaType.PHOTO
                            ? "Foto en fazla 5MB olabilir"
                            : "Video en fazla 100MB olabilir"
            );
        }

        String filename = file.getOriginalFilename();

        if (filename == null || filename.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dosya adı yok");
        }

        String lower = filename.toLowerCase();

        boolean valid = type == MediaType.PHOTO
                ? lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")
                : lower.endsWith(".mp4") || lower.endsWith(".mov");

        if (!valid) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    type == MediaType.PHOTO
                            ? "Foto formatı: .jpg / .jpeg / .png"
                            : "Video formatı: .mp4 / .mov"
            );
        }
    }

    private String buildUrl(String filename) {
        if (filename == null || filename.isBlank()) {
            return null;
        }

        String base = storageBaseUrl.endsWith("/")
                ? storageBaseUrl
                : storageBaseUrl + "/";

        return base + filename;
    }
}