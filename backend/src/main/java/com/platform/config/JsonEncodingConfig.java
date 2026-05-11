package com.platform.config;

import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.converter.StringHttpMessageConverter;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// JSON yanıtların Content-Type'ında charset=UTF-8 olduğunu garantiler.
// Bug A fix: PowerShell ve diğer client'lar charset eksikliğinde Latin-1'e fallback ediyor.
@Configuration
public class JsonEncodingConfig implements WebMvcConfigurer {

    @Override
    public void extendMessageConverters(List<HttpMessageConverter<?>> converters) {
        for (HttpMessageConverter<?> conv : converters) {
            if (conv instanceof MappingJackson2HttpMessageConverter jackson) {
                jackson.setSupportedMediaTypes(List.of(
                        new MediaType("application", "json", StandardCharsets.UTF_8),
                        MediaType.APPLICATION_JSON
                ));
            } else if (conv instanceof StringHttpMessageConverter str) {
                str.setDefaultCharset(StandardCharsets.UTF_8);
            }
        }
    }
}