# Düğün Platformu — Frontend

Doğu Anadolu'nun (Van, Hakkari, Şırnak) düğün hizmet veren işletmeleri için modern, mobil-öncelikli React arayüzü.

> **Backend uyumlu** — Spring Boot tabanlı backend'inle (229 testten geçen) tam API uyumlu çalışır. Komisyonsuz, doğrudan WhatsApp iletişim odaklı.

---

## 🚀 Hızlı Başlangıç

### 1. Bağımlılıkları yükle

```bash
npm install
```

> **Not:** İlk kurulumda 1-2 dakika sürebilir. `node_modules/` zaten `.gitignore`'da.

### 2. Backend URL'ini ayarla

`.env` dosyasını aç ve backend adresini gir:

```env
VITE_API_URL=http://localhost:8080
```

> Production için: `VITE_API_URL=https://api.senin-domainin.com`

### 3. Geliştirme sunucusunu başlat

```bash
npm run dev
```

Tarayıcıda otomatik açılır → **http://localhost:5173**

### 4. Production build

```bash
npm run build       # dist/ klasörü oluşturur
npm run preview     # build'i lokal olarak test et
```

---

## 🔑 Demo Giriş Bilgileri

Backend ilk açılışta bu admin hesabını otomatik oluşturur:

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | `admin@platform.com` | `admin123` |

> ⚠ **Production'a geçerken bu şifreyi mutlaka değiştir!**

Vendor hesabı oluşturmak için: ana sayfa → "**Ücretsiz İşletme Ekle**" → 2 adımlı form.

---

## 🎨 Tasarım Sistemi

| Element | Değer |
|---------|-------|
| **Birincil Renk** | Terracotta `#B6451F` |
| **Arka Plan** | Sıcak Krem `#FAF3E7` |
| **Aksan** | Safran/Altın `#D4A017` |
| **Karanlık** | Bordo `#6B1F1F` |
| **Display Font** | Fraunces (serif) |
| **Body Font** | Plus Jakarta Sans |
| **Vibe** | Editöryel-magazin × Doğu Anadolu kilim sıcaklığı |

Renkleri/fontları düzenlemek için: `tailwind.config.js`

---

## 📁 Proje Yapısı

```
src/
├── components/
│   ├── admin/           Admin paneli layout
│   ├── business/        BusinessCard, MediaGallery, FilterPanel, vb.
│   ├── common/          Navbar, Footer, Logo, ProtectedRoute
│   ├── ui/              HomePage blokları (Hero, CategoryGrid, vb.)
│   └── vendor/          Vendor paneli layout
├── pages/
│   ├── admin/           Dashboard, BusinessList, BusinessForm, Incomplete, Vendors
│   ├── vendor/          Dashboard, Profile, Media, Availability, Prices, Services
│   ├── HomePage.jsx
│   ├── CategoryListPage.jsx
│   ├── BusinessDetailPage.jsx
│   ├── LoginPage.jsx
│   ├── AddBusinessPage.jsx
│   └── NotFoundPage.jsx
├── services/            Backend API client'leri (axios)
├── store/               AuthContext, CityContext
├── utils/               constants, formatters, whatsappHelper
├── App.jsx              Tüm router tanımları
├── main.jsx             Provider'lar + entry
└── index.css            Tailwind + custom utilities
```

---

## 🔌 Backend API Eşleşmesi

Bu frontend, aşağıdaki backend endpoint'lerini bekler:

| Yol | Açıklama |
|-----|----------|
| `POST /api/auth/login` | Giriş (admin + vendor) |
| `POST /api/auth/register` | Vendor self-register |
| `GET /api/businesses` | Liste (page, size, sort, category, cityId) |
| `GET /api/businesses/featured` | Öne çıkanlar |
| `GET /api/businesses/{id}` | Detay (media, priceInfo, serviceTypes, availability) |
| `POST /api/businesses` | Admin oluştur |
| `PUT /api/businesses/{id}` | Güncelle |
| `PATCH /api/businesses/{id}/status?status=...` | Durum değiştir |
| `DELETE /api/businesses/{id}` | Sil |
| `POST /api/media/upload` | Multipart yükleme |
| `DELETE /api/media/{id}` | Medya sil |
| `GET /api/cities` | Şehirler + ilçeler |
| `GET /api/availability/{businessId}` | Müsaitlik |
| `PUT /api/availability/{businessId}` | Müsaitlik güncelle |
| `GET /api/prices/business/{id}` | Fiyat bilgisi |
| `PUT /api/prices/business/{id}` | Fiyat upsert |
| `GET /api/service-types/business/{id}` | Hizmet türleri |
| `PUT /api/service-types/business/{id}` | Toplu replace |
| `GET /api/vendor/me` | Vendor kendi profili |
| `PUT /api/vendor/me` | Vendor profil güncelle |
| `PUT /api/vendor/availability` | Vendor müsaitlik |
| `GET /api/admin/dashboard` | Admin istatistikleri |
| `GET /api/admin/incomplete-profiles` | Eksik profiller |
| `GET /api/admin/vendors` | Vendor listesi |

---

## 📱 Sayfalar

### Public
- **/** — Ana sayfa (hero, kategoriler, öne çıkanlar, şehir keşfi, video, CTA)
- **/kategori/:slug** — Kategori listeleme + filtreler
- **/isletme/:id** — İşletme detay (galeri, fiyat, hizmetler, müsaitlik, WhatsApp)
- **/giris** — Vendor + admin girişi
- **/isletme-ekle** — Vendor self-register (2 adım)

### Admin (`/admin/*` — sadece ADMIN rolü)
- **/admin** — Dashboard
- **/admin/isletmeler** — Tüm işletmeler tablo görünümü
- **/admin/isletme/yeni** — Yeni işletme oluştur
- **/admin/isletme/:id/duzenle** — İşletme düzenle
- **/admin/eksikler** — Eksik profil listesi
- **/admin/vendorlar** — Vendor hesapları

### Vendor (`/panel/*` — sadece VENDOR rolü)
- **/panel** — Vendor dashboard (profil tamamlama, durumun)
- **/panel/profil** — Bilgileri düzenle
- **/panel/medya** — Foto/video yükle
- **/panel/musaitlik** — Durum + dolu günler
- **/panel/fiyatlar** — 3 fiyat grubu (düğün/nişan/eğlence)
- **/panel/hizmetler** — Hizmet türleri yönet

---

## 🛠 Teknoloji Yığını

- **React 18** — UI
- **Vite** — Build aracı
- **React Router 6** — Routing
- **Tailwind CSS 3.4** — Stil
- **Axios** — HTTP client
- **Lucide React** — İkonlar
- **Google Fonts** — Fraunces + Plus Jakarta Sans

---

## ⚙ Önemli Notlar

1. **JWT** localStorage'da saklanır, axios interceptor otomatik header'a ekler.
2. **401 yanıtında** kullanıcı otomatik logout edilir (auth sayfaları hariç).
3. **WhatsApp linkleri** akıllı: `0` veya `90` prefix'i otomatik düzeltilir.
4. **Mobil-öncelikli** — Tüm sayfalar 380px-380px viewport için optimize.
5. **Türkçe slug** — `slugify()` Türkçe karakterleri (ç, ğ, ı, ö, ş, ü) doğru çevirir.

---

## 🐛 Sorun Giderme

**API'ye bağlanamıyor:**
```bash
# Backend ayakta mı?
curl http://localhost:8080/api/businesses
# .env'deki URL doğru mu?
cat .env
```

**`@types/react` 403 hatası:**
Bu, build paketleyen ortamın policy'sinden kaynaklanıyor olabilir. Lokal makinanda `npm install` sorunsuz çalışır.

**Demo veri yok:**
Backend'in `data.sql` veya seed servisi hesapları + işletmeleri oluşturmuş olmalı. Backend test guide'ına bak.

---

## 📝 Lisans

Proprietary — tüm hakları saklıdır.

---

**🎉 İyi düğünler!**
