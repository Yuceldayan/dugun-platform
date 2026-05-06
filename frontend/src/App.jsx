import { useState } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import './App.css'

// --- VERİTABANI (İkonlar ve Dolu Tarihler Eklendi) ---
const kategoriVerileri = {
  "Sanatçılar": {
    ikon: "🎤",
    kisiler: [
      { isim: "Şiyar Berwari", tel: "0532 123 45 67", aciklama: "Yöresel müzik ve düğün organizasyonları alanında sevilen bir ses.", doluTarihler: ["15", "16", "22", "29"] },
      { isim: "Hozan Menica", tel: "0505 987 65 43", aciklama: "Kürtçe ve Türkçe pop-arabesk tarzıyla düğünlerin vazgeçilmezi.", doluTarihler: ["10", "11", "17", "24"] },
      { isim: "Yerel Müzik Grubu", tel: "0544 111 22 33", aciklama: "Davul, zurna ve klavye ekibiyle tam kadro hizmet.", doluTarihler: ["12", "19", "26"] }
    ]
  },
  "Aşçı": {
    ikon: "👨‍🍳",
    kisiler: [
      { isim: "Mehmet Usta", tel: "0555 444 33 22", aciklama: "Bin kişilik dev kazanlarda yöresel yemekler uzmanı.", doluTarihler: ["14", "15", "21"] },
      { isim: "Hüseyin Usta", tel: "0533 777 88 99", aciklama: "Toplu organizasyonlar, taziye ve düğün yemekleri.", doluTarihler: ["8", "15", "22", "29"] },
      { isim: "Yöresel Yemek Ekibi", tel: "0532 000 11 22", aciklama: "Kadınlardan oluşan, içli köfte ve ev yemekleri yapan özel ekip.", doluTarihler: ["18", "19", "25"] }
    ]
  },
  "Kameraman": {
    ikon: "🎥",
    kisiler: [
      { isim: "Dış Çekim", tel: "0530 111 11 11", aciklama: "Tarihi ve doğal mekanlarda profesyonel dış mekan çekimleri.", doluTarihler: ["5", "12", "19"] },
      { isim: "Drone Operatörü", tel: "0530 222 22 22", aciklama: "4K havadan video çekimi.", doluTarihler: ["15", "20", "25"] }
    ]
  },
  "Kadın Kuaförü": { ikon: "💇‍♀️", kisiler: [{ isim: "Gelin Başı", tel: "0540 100 00 00", aciklama: "Özel tasarım gelin saçı.", doluTarihler: ["15", "16", "22"] }] },
  "Erkek Kuaförü": { ikon: "💈", kisiler: [{ isim: "Damat Tıraşı", tel: "0541 300 00 00", aciklama: "Cilt bakımı ve damat tıraşı.", doluTarihler: ["14", "15", "21"] }] },
  "Yöresel Kıyafet": { ikon: "👗", kisiler: [{ isim: "Kaftan", tel: "0542 500 00 00", aciklama: "Özel işlemeli, kiralık kaftanlar.", doluTarihler: ["10", "20"] }] },
  "Gelinlikçi": { ikon: "👰", kisiler: [{ isim: "Özel Dikim", tel: "0543 700 00 00", aciklama: "Ölçüye göre gelinlik tasarımı.", doluTarihler: [] }] },
  "Düğün Salonu": { ikon: "🏰", kisiler: [{ isim: "Kır Düğünü", tel: "0544 900 00 00", aciklama: "Açık havada geniş kapasiteli kır bahçesi.", doluTarihler: ["15", "22", "29"] }] },
  "Çaycı": { ikon: "☕", kisiler: [{ isim: "Semaver Ekibi", tel: "0545 003 30 00", aciklama: "Büyük semaverlerle toplu çay ikramı.", doluTarihler: ["15", "16"] }] },
  "Organizasyoncu": { ikon: "🎉", kisiler: [{ isim: "Kına Organizasyonu", tel: "0546 005 50 00", aciklama: "Nedime ekibi ve taht kurulumu.", doluTarihler: ["14", "21", "28"] }] }
};

// --- 1. ANA SAYFA BİLEŞENİ ---
function Home() {
  const anaKategoriler = Object.keys(kategoriVerileri);
  const [seciliKategori, setSeciliKategori] = useState(null);
  const [aramaKelimesi, setAramaKelimesi] = useState('');
  
  const navigate = useNavigate(); 

  const listelenecekHizmetler = seciliKategori 
    ? kategoriVerileri[seciliKategori].kisiler.filter(hizmet => 
        hizmet.isim.toLowerCase().includes(aramaKelimesi.toLowerCase())
      )
    : [];

  return (
    <div className="uygulama-govdesi">
      {/* SIDEBAR */}
      <aside className="sol-menu">
        {anaKategoriler.map((kategori, index) => (
          <button 
            key={index} 
            onClick={() => {
              setSeciliKategori(kategori);
              setAramaKelimesi('');
            }} 
            className={`menu-butonu ${seciliKategori === kategori ? 'aktif' : ''}`}
          >
            <span className="ikon">{kategoriVerileri[kategori].ikon}</span> {kategori}
          </button>
        ))}
      </aside>

      {/* ANA İÇERİK */}
      <main className="icerik-alani">
        {seciliKategori ? (
          <div className="kategori-detayi">
            <h2>{kategoriVerileri[seciliKategori].ikon} {seciliKategori} Rehberi</h2>
            <div className="kart-izgarasi">
              {listelenecekHizmetler.length > 0 ? (
                listelenecekHizmetler.map((hizmet, index) => (
                  <div 
                    key={index} 
                    className="hizmet-karti"
                    onClick={() => navigate(`/detay/${seciliKategori}/${hizmet.isim}`)}
                  >
                    <div className="kisi-ikon">{kategoriVerileri[seciliKategori].ikon}</div>
                    <h3>{hizmet.isim}</h3>
                    <p>Detay ve Takvim ➔</p>
                  </div>
                ))
              ) : (
                <p className="arama-sonucu-yok">"{aramaKelimesi}" için sonuç bulunamadı.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="bos-durum">
            <span className="buyuk-ikon">📅</span>
            <h2>Hizmet almak istediğiniz alanı seçin.</h2>
            <p>Hizmet Protokolü'ne hoş geldiniz.</p>
          </div>
        )}
      </main>
    </div>
  )
}

// --- 2. DETAY SAYFASI VE TAKVİM BİLEŞENİ ---
function DetaySayfasi() {
  const navigate = useNavigate();
  const { kategoriAd, kisiAd } = useParams(); 
  
  const kategoriBilgisi = kategoriVerileri[kategoriAd];
  const kisiDetayi = kategoriBilgisi?.kisiler.find(k => k.isim === kisiAd);

  if (!kisiDetayi) return <div className="detay-sayfasi"><h2>Kişi bulunamadı.</h2><button onClick={() => navigate('/')}>Geri Dön</button></div>;

  const gunler = Array.from({length: 30}, (_, i) => (i + 1).toString());

  return (
    <div className="detay-sayfasi-kapsayici">
      
      {/* SOL TARAF: KİŞİ BİLGİLERİ */}
      <div className="detay-karti">
        <button className="geri-butonu" onClick={() => navigate(-1)}>⬅ Geri Dön</button>
        
        <div className="detay-baslik">
          <div className="buyuk-kisi-ikon">{kategoriBilgisi.ikon}</div>
          <h2>{kisiDetayi.isim}</h2>
          <span className="detay-kategori-etiketi">{kategoriAd}</span>
        </div>
        
        <div className="detay-icerik">
          <div className="bilgi-kutusu">
            <strong>📞 İletişim Numarası:</strong>
            <p className="tel-no">{kisiDetayi.tel}</p>
          </div>
          <div className="bilgi-kutusu">
            <strong>📝 Hizmet Açıklaması:</strong>
            <p>{kisiDetayi.aciklama}</p>
          </div>
        </div>
        <button className="ara-butonu">Hemen Ara</button>
      </div>

      {/* SAĞ TARAF: MÜSAİTLİK TAKVİMİ */}
      <div className="takvim-karti">
        <h3>📅 Müsaitlik Takvimi</h3>
        <p className="takvim-bilgi">Kırmızı günler doludur, yeşil günler müsaittir.</p>
        
        <div className="takvim-izgarasi">
          {gunler.map(gun => {
            const doluMu = kisiDetayi.doluTarihler.includes(gun);
            return (
              <div 
                key={gun} 
                className={`takvim-gun ${doluMu ? 'dolu' : 'bos'}`}
                onClick={() => {
                  if(!doluMu) alert(`${gun}. gün için rezervasyon isteği gönderildi!`);
                  else alert(`Maalesef ${gun}. gün dolu, lütfen yeşil günlerden birini seçin.`);
                }}
              >
                {gun}
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}

// --- 3. ANA UYGULAMA (ROUTER) ---
function App() {
  return (
    <BrowserRouter>
      <div className="sayfa-tasarimi">
        {/* NAVBAR */}
        <header className="ust-bilgi">
          <div className="logo-alani">
            {/* BAŞLIK DÜZELTİLDİ */}
            <h1>81 İle Doğru</h1>
            <p>Hizmet Protokolü</p>
          </div>
          
          <div className="kullanici-islemleri">
            <button className="giris-butonu">Giriş</button>
            <button className="kayit-butonu">Kayıt Ol</button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detay/:kategoriAd/:kisiAd" element={<DetaySayfasi />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App