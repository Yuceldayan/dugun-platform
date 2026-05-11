package com.platform.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Şehir tablosu — Van, Hakkari, Şırnak ve ilçeleri
// Her satır bir (şehir, ilçe) ikilisi: (Van, Merkez), (Van, Başkale), (Hakkari, Yüksekova) ...
@Entity
@Table(name = "cities")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class City {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;       // "Van", "Hakkari", "Şırnak"

    @Column(nullable = false, length = 50)
    private String district;   // "Merkez", "Başkale", "Yüksekova" vs.

    @Column(nullable = false)
    private boolean active = true;
}