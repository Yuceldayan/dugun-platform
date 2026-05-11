package com.platform.entity;

import com.platform.enums.CategoryType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Kategori tablosu — 6 ana kategori (sanatçı, salon, kuaför, fotoğrafçı, aşçı, organizasyon)
@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(unique = true, nullable = false, length = 30)
    private CategoryType type;

    @Column(nullable = false, length = 50)
    private String displayName;   // "Sanatçı", "Düğün Salonu" vs.

    @Column(length = 50)
    private String iconName;      // frontend ikonu — mikrofon, bina, kamera...

    @Column(nullable = false)
    private boolean active = true;
}