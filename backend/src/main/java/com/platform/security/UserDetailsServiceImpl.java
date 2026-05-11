package com.platform.security;

import com.platform.entity.User;
import com.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

// Spring Security'nin User tablosunu okuma yöntemi.
// Login sırasında email gelir, biz buradan UserDetails döneriz.
@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Kullanıcı bulunamadı: " + email));

        // Spring'in kendi User sınıfı — bizim entity'mizden farklı, sadece auth için
        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),                                          // BCrypt hash
                user.isActive(),                                             // enabled
                true,                                                        // accountNonExpired
                true,                                                        // credentialsNonExpired
                true,                                                        // accountNonLocked
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
                // → ROLE_ADMIN veya ROLE_VENDOR. Spring "ROLE_" prefix'ini bekler.
        );
    }
}