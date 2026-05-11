package com.platform.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

// Her HTTP isteğinde bir kez çalışır. Token varsa SecurityContext'e kullanıcıyı yerleştirir.
@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // Token yok veya format yanlış → filter'ı atla.
        // SecurityConfig bu endpoint için auth gerekiyorsa 401/403 döndürecek.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);   // "Bearer " sonrası kısım

        // Token geçersiz (imza yanlış, expired vs.) → atla
        if (!jwtUtil.isValid(token)) {
            filterChain.doFilter(request, response);
            return;
        }

        // Token geçerli — Spring'e "bu kullanıcı kim" diyoruz
        String email = jwtUtil.getEmail(token);
        String role = jwtUtil.getRole(token);

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,   // credentials gerekli değil; token zaten kanıt
                        List.of(new SimpleGrantedAuthority("ROLE_" + role))
                );
        authentication.setDetails(
                new WebAuthenticationDetailsSource().buildDetails(request));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        // ↑ Artık bu request boyunca "auth.getPrincipal()" → email
        //   "auth.getAuthorities()" → ROLE_ADMIN veya ROLE_VENDOR

        filterChain.doFilter(request, response);
    }
}