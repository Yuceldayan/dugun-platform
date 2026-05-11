package com.platform.dto.request;

import com.platform.enums.MediaType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Media yükleme meta verisi — dosyanın kendisi MultipartFile olarak ayrı gelir.
@Data
public class MediaUploadRequest {

    @NotNull(message = "Medya tipi zorunlu (PHOTO / VIDEO)")
    private MediaType type;

    @Size(max = 200)
    private String title;             // opsiyonel başlık

    private Integer displayOrder;     // opsiyonel sıra (yoksa 0)
}