package com.platform.entity;

import com.platform.enums.UserRole;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

// Kullanıcı tablosu — admin ve vendor aynı tabloda, role ile ayrılır
// Vendor ise businessId kendi işletmesini gösterir; admin ise null kalır
@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    

    @Column(unique = true, nullable = false, length = 100)
    private String email;


    @JsonIgnore
    @Column(nullable = false, length = 100)
    private String password;   // BCrypt hash — asla plain saklanmaz

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private UserRole role;

    private Long businessId;   // sadece VENDOR için dolu, ADMIN için null

    @Column(nullable = false)
    private boolean active = true;
}