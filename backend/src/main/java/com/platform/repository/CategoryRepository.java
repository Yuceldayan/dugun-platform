package com.platform.repository;

import com.platform.entity.Category;
import com.platform.enums.CategoryType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    // Enum'a göre tek kategori bul (ör. CategoryType.ARTIST)
    Optional<Category> findByType(CategoryType type);

    // Sadece aktif kategoriler — admin pasif yapmışları gizler
    List<Category> findByActiveTrue();
}