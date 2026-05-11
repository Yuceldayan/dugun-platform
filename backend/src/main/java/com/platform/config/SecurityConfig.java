package com.platform.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.platform.dto.response.ErrorResponse;
import com.platform.security.JwtFilter;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@RequiredArgsConstructor
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationEntryPoint authenticationEntryPoint(ObjectMapper mapper) {
        return (req, res, ex) -> {
            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            res.setContentType(MediaType.APPLICATION_JSON_VALUE);
            res.setCharacterEncoding("UTF-8");
            res.getWriter().write(mapper.writeValueAsString(
                    ErrorResponse.of(401, "Giriş yapmanız gerekiyor")
            ));
        };
    }

    @Bean
    public AccessDeniedHandler accessDeniedHandler(ObjectMapper mapper) {
        return (req, res, ex) -> {
            res.setStatus(HttpServletResponse.SC_FORBIDDEN);
            res.setContentType(MediaType.APPLICATION_JSON_VALUE);
            res.setCharacterEncoding("UTF-8");
            res.getWriter().write(mapper.writeValueAsString(
                    ErrorResponse.of(403, "Bu işlem için yetkiniz yok")
            ));
        };
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            AuthenticationEntryPoint authEntryPoint,
            AccessDeniedHandler accessDeniedHandler
    ) throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)

            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(authEntryPoint)
                .accessDeniedHandler(accessDeniedHandler)
            )

            .authorizeHttpRequests(auth -> auth

                // ============ HERKESE AÇIK ============
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/businesses/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/cities/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/availability/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/media/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/prices/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/service-types/**").permitAll()
                .requestMatchers("/uploads/**").permitAll()
                .requestMatchers("/error").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()

                // Analytics track — ADMIN kuralından ÖNCE gelmeli (ilk eşleşen kazanır)
                .requestMatchers(HttpMethod.POST, "/api/analytics/track").permitAll()

                // ============ SADECE ADMIN ============
                // Not: /api/analytics/track yukarıda permitAll aldığı için buraya düşmez
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/analytics/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/businesses").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/businesses/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH, "/api/businesses/**").hasRole("ADMIN")

                // ============ ADMIN VEYA VENDOR ============
                .requestMatchers("/api/media/upload").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.DELETE, "/api/media/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.PUT, "/api/businesses/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.PUT, "/api/availability/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.PUT, "/api/prices/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.POST, "/api/service-types/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.PUT, "/api/service-types/**").hasAnyRole("ADMIN", "VENDOR")
                .requestMatchers(HttpMethod.DELETE, "/api/service-types/**").hasAnyRole("ADMIN", "VENDOR")

                // ============ SADECE VENDOR ============
                .requestMatchers("/api/vendor/**").hasRole("VENDOR")

                // ============ KALAN HER ŞEY ============
                .anyRequest().authenticated()
            )

            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}