package com.platform.dto.response;

import com.platform.entity.Media;
import com.platform.enums.MediaType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MediaResponse {

    private Long id;
    private MediaType type;
    private String url;
    private String title;
    private Integer displayOrder;

    public static MediaResponse from(Media media, String fullUrl) {
        MediaResponse r = new MediaResponse();

        r.setId(media.getId());
        r.setType(media.getType());

        // Controller tarafından oluşturulan tam public URL
        r.setUrl(fullUrl);

        r.setTitle(media.getTitle());
        r.setDisplayOrder(media.getDisplayOrder());

        return r;
    }
}