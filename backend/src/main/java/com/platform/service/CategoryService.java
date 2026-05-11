package com.platform.service;

import com.platform.entity.Category;
import com.platform.enums.CategoryType;
import com.platform.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

// Kategori iş mantığı — şu an çok basit, ileride admin kategori yönetimi eklenebilir.
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

    // Aktif kategorilerin listesi (ana sayfada CategoryGrid bunu kullanır)
    public List<Category> getAllActive() {
        return categoryRepository.findByActiveTrue();
    }

    // Enum'a göre tek kategori (örn. CategoryType.ARTIST)
    public Optional<Category> getByType(CategoryType type) {
        return categoryRepository.findByType(type);
    }
}