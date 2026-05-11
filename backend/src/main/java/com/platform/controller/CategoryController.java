package com.platform.controller;

import com.platform.entity.Category;
import com.platform.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Kategori endpoint'leri — şu an sadece liste, ileride admin CRUD eklenebilir.
@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // GET /api/categories — aktif tüm kategoriler (CategoryGrid bunu çağıracak)
    @GetMapping
    public List<Category> getAll() {
        return categoryService.getAllActive();
    }
}