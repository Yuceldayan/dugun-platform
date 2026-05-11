package com.platform.repository;

import com.platform.entity.User;
import com.platform.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Login için — email ile kullanıcı bul
    Optional<User> findByEmail(String email);

    // Rol bazlı listele — tüm vendor'lar veya tüm admin'ler
    List<User> findByRole(UserRole role);

    // Kayıt sırasında — bu email zaten alınmış mı kontrol
    boolean existsByEmail(String email);
}