/**
 * mockData.js — Offline / Geçici Geliştirme Ortamı İçin Sahte Veritabanı
 * Backend kapalı olduğunda veya API erişilemediğinde kullanılır.
 */

export const MOCK_KULLANICILAR = [
  { id: 1, adSoyad: 'Fırat Admin', email: 'admin@platform.com', rol: 'ADMIN', aktif: true, tarih: '2025-01-15' },
  { id: 2, adSoyad: 'Selin Koç', email: 'selin@mail.com', rol: 'KULLANICI', aktif: true, tarih: '2025-02-10' },
  { id: 3, adSoyad: 'Ahmet Mekan', email: 'ahmet@mekan.com', rol: 'VENDOR', aktif: true, tarih: '2025-03-01' },
];

export const MOCK_MEKANLAR = [
  {
    id: 1,
    sahipId: 3,
    ad: 'Grand Balo Salonu',
    il: 'İstanbul',
    ilce: 'Beşiktaş',
    tip: 'balo-salonu',
    kapasite: 500,
    basFiyat: 150000,
    ortalamaPuan: 4.8,
    yorumSayisi: 127,
    oneCikan: true,
    aktif: true,
    onayDurumu: 'ONAYLANDI',
    telefon: '0212 123 45 67',
    email: 'info@grandbalo.com',
    aciklama: 'İstanbul Boğazı\'nın muhteşem manzarasına karşı, 500 kişilik kapasitesiyle şehrin en prestijli düğün mekanlarından biri olan Grand Balo Salonu, hayalinizdeki düğünü gerçeğe dönüştürmek için tüm detayları düşünmüş.\n\nModern mimarisi ve zarif dekorasyonu ile dikkat çeken salonumuz, profesyonel ekibimiz eşliğinde en özel günlerinize ev sahipliği yapmaktadır.',
    fotograflar: [
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1200&q=80',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80',
    ],
    ozellikler: ['otopark', 'valet', 'wifi', 'engelli'],
    paketler: [
      { ad: 'Temel Paket', fiyat: 150000, kisi: 200, icerik: ['Salon kiralama', 'Temel dekorasyon', 'Ses sistemi'] },
      { ad: 'Standart Paket', fiyat: 220000, kisi: 350, icerik: ['Salon kiralama', 'Premium dekorasyon', 'Ses & Işık sistemi'] },
    ],
  },
  {
    id: 2,
    sahipId: 3,
    ad: 'Doğa Kır Bahçesi',
    il: 'Bursa',
    ilce: 'Mudanya',
    tip: 'kir-dugunu',
    kapasite: 300,
    basFiyat: 85000,
    ortalamaPuan: 4.9,
    yorumSayisi: 89,
    oneCikan: false,
    aktif: true,
    onayDurumu: 'ONAYLANDI',
    telefon: '0532 987 65 43',
    email: 'info@dogakir.com',
    aciklama: 'Doğanın kalbinde, yeşil bahçede büyülü bir düğün deneyimi.',
    fotograflar: [
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80',
    ],
    ozellikler: ['otopark', 'bahce', 'cocuk-alani'],
    paketler: [],
  },
  {
    id: 3,
    sahipId: 4,
    ad: 'Bodrum Terrace Hotel',
    il: 'Muğla',
    ilce: 'Bodrum',
    tip: 'otel',
    kapasite: 200,
    basFiyat: 220000,
    ortalamaPuan: 4.7,
    yorumSayisi: 63,
    oneCikan: true,
    aktif: true,
    onayDurumu: 'ONAYLANDI',
    telefon: '0252 316 00 00',
    aciklama: 'Deniz manzaralı teras ve lüks konaklama.',
    fotograflar: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80',
    ],
    ozellikler: ['valet', 'havuz', 'wifi'],
    paketler: [],
  },
];

export const MOCK_REZERVASYONLAR = [
  {
    id: 1,
    kullaniciId: 2,
    mekanId: 1,
    mekanAd: 'Grand Balo Salonu',
    mekanIl: 'İstanbul',
    musteriAd: 'Selin Koç',
    tarih: '2025-08-15',
    kisiSayisi: 350,
    durum: 'ONAYLANDI',
    olusturmaTarih: '2025-05-01',
    iletisimTipi: 'REZERVASYON',
    telefon: '0505 123 45 67'
  },
  {
    id: 2,
    kullaniciId: 2,
    mekanId: 2,
    mekanAd: 'Doğa Kır Bahçesi',
    mekanIl: 'Bursa',
    musteriAd: 'Selin Koç',
    tarih: '2025-09-20',
    kisiSayisi: 200,
    durum: 'BEKLEMEDE',
    olusturmaTarih: '2025-05-03',
    iletisimTipi: 'BILGI',
    telefon: '0505 123 45 67'
  }
];

export const MOCK_YORUMLAR = [
  { id: 1, mekanId: 1, kullaniciId: 2, adSoyad: 'Selin K.', puan: 5, yorum: 'Mükemmel bir mekan! Ekip çok profesyoneldi.', tarih: '2025-04-15' },
  { id: 2, mekanId: 1, kullaniciId: 5, adSoyad: 'Murat B.', puan: 5, yorum: 'Hayalimizden de güzeldi. Kesinlikle tavsiye ediyorum.', tarih: '2025-03-22' },
];

export const MOCK_FAVORILER = [1, 3]; // mekan ID listesi

/**
 * Sahte (Mock) gecikme simülasyonu
 */
export const delay = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));
