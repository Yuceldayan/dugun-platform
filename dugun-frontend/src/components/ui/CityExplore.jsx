import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { useCities } from '../../store/CityContext';

// ──────────────────────────────────────────────────────────
// 81 İL → 7 BÖLGE EŞLEŞTİRMESİ
// ──────────────────────────────────────────────────────────
const CITY_REGION = {
  // Marmara
  'İstanbul': 'marmara', 'Bursa': 'marmara', 'Kocaeli': 'marmara',
  'Tekirdağ': 'marmara', 'Edirne': 'marmara', 'Çanakkale': 'marmara',
  'Balıkesir': 'marmara', 'Kırklareli': 'marmara', 'Sakarya': 'marmara',
  'Bilecik': 'marmara', 'Yalova': 'marmara',
  // Ege
  'İzmir': 'ege', 'Manisa': 'ege', 'Aydın': 'ege', 'Muğla': 'ege',
  'Denizli': 'ege', 'Afyonkarahisar': 'ege', 'Afyon': 'ege',
  'Kütahya': 'ege', 'Uşak': 'ege',
  // Akdeniz
  'Antalya': 'akdeniz', 'Mersin': 'akdeniz', 'Adana': 'akdeniz',
  'Hatay': 'akdeniz', 'Isparta': 'akdeniz', 'Burdur': 'akdeniz',
  'Kahramanmaraş': 'akdeniz', 'Osmaniye': 'akdeniz',
  // İç Anadolu
  'Ankara': 'icanadolu', 'Konya': 'icanadolu', 'Kayseri': 'icanadolu',
  'Eskişehir': 'icanadolu', 'Sivas': 'icanadolu', 'Aksaray': 'icanadolu',
  'Karaman': 'icanadolu', 'Kırıkkale': 'icanadolu', 'Kırşehir': 'icanadolu',
  'Çankırı': 'icanadolu', 'Yozgat': 'icanadolu', 'Niğde': 'icanadolu',
  'Nevşehir': 'icanadolu',
  // Karadeniz
  'Trabzon': 'karadeniz', 'Samsun': 'karadeniz', 'Ordu': 'karadeniz',
  'Rize': 'karadeniz', 'Giresun': 'karadeniz', 'Sinop': 'karadeniz',
  'Tokat': 'karadeniz', 'Amasya': 'karadeniz', 'Çorum': 'karadeniz',
  'Bartın': 'karadeniz', 'Karabük': 'karadeniz', 'Zonguldak': 'karadeniz',
  'Bayburt': 'karadeniz', 'Gümüşhane': 'karadeniz', 'Artvin': 'karadeniz',
  'Düzce': 'karadeniz', 'Bolu': 'karadeniz', 'Kastamonu': 'karadeniz',
  // Doğu Anadolu
  'Van': 'doguanadolu', 'Erzurum': 'doguanadolu', 'Malatya': 'doguanadolu',
  'Elazığ': 'doguanadolu', 'Bitlis': 'doguanadolu', 'Bingöl': 'doguanadolu',
  'Tunceli': 'doguanadolu', 'Hakkari': 'doguanadolu', 'Muş': 'doguanadolu',
  'Ağrı': 'doguanadolu', 'Ardahan': 'doguanadolu', 'Iğdır': 'doguanadolu',
  'Erzincan': 'doguanadolu', 'Kars': 'doguanadolu',
  // Güneydoğu Anadolu
  'Gaziantep': 'guneydogu', 'Şanlıurfa': 'guneydogu', 'Diyarbakır': 'guneydogu',
  'Mardin': 'guneydogu', 'Batman': 'guneydogu', 'Siirt': 'guneydogu',
  'Şırnak': 'guneydogu', 'Adıyaman': 'guneydogu', 'Kilis': 'guneydogu',
};

const REGION_NEIGHBORS = {
  marmara:     ['ege', 'karadeniz'],
  ege:         ['marmara', 'akdeniz', 'icanadolu'],
  akdeniz:     ['ege', 'icanadolu', 'guneydogu'],
  icanadolu:   ['marmara', 'ege', 'akdeniz', 'karadeniz', 'doguanadolu', 'guneydogu'],
  karadeniz:   ['marmara', 'icanadolu', 'doguanadolu'],
  doguanadolu: ['icanadolu', 'karadeniz', 'guneydogu'],
  guneydogu:   ['akdeniz', 'icanadolu', 'doguanadolu'],
};

// ──────────────────────────────────────────────────────────
// CITY → IMAGE MAP
// Path: /image/cities/{slug}.webp  (public/image/cities/ klasörüne at)
// Foto yoksa otomatik gradient'e fallback olur — broken image gösterilmez
// ──────────────────────────────────────────────────────────
const CITY_IMAGE_MAP = {
  'Hakkari': '/image/cities/hakkari.webp',
  'Van':     '/image/cities/van.webp',
  'Şırnak':  '/image/cities/sirnak.webp',
  'Bitlis':  '/image/cities/bitlis.webp',
  // Diğer şehirler için path'leri ekle:
  // 'İstanbul': '/image/cities/istanbul.webp',
  // 'Ankara':   '/image/cities/ankara.webp',
  // ...
};

// ──────────────────────────────────────────────────────────
// "Yakın şehir" skorlama
// ──────────────────────────────────────────────────────────
function scoreCity(cityName, selectedCity) {
  if (!selectedCity)               return 0;
  if (cityName === selectedCity)   return 100;

  const cityRegion     = CITY_REGION[cityName];
  const selectedRegion = CITY_REGION[selectedCity];
  if (!cityRegion || !selectedRegion) return 0;

  if (cityRegion === selectedRegion) return 50;
  if (REGION_NEIGHBORS[selectedRegion]?.includes(cityRegion)) return 25;
  return 0;
}

function getSmartCities(allCities, selectedCity, n = 4) {
  if (!Array.isArray(allCities) || allCities.length === 0) return [];
  if (!selectedCity) return allCities.slice(0, n);

  const scored = allCities
    .map(name => ({ name, score: scoreCity(name, selectedCity) }))
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, n);
}

// ──────────────────────────────────────────────────────────
// Main component
// ──────────────────────────────────────────────────────────
export default function CityExplore() {
  const { cityNames, selectedCity, setSelectedCity } = useCities();
  const navigate = useNavigate();

  const visibleCities = getSmartCities(cityNames, selectedCity, 4);

  if (visibleCities.length === 0) return null;

  const handleCityClick = (cityName) => {
    setSelectedCity(cityName);
    navigate('/kategori/sanatcilar');
  };

  return (
    <section className="section-pad">
      <div className="container-x">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-2xl">
            {selectedCity ? (
              <p className="eyebrow mb-4">
                <MapPin size={12} />
                {selectedCity} Yakını
              </p>
            ) : (
              <p className="eyebrow mb-4">Şehirler</p>
            )}
            <h2 className="h-display text-display-sm lg:text-display-md text-ink leading-[1.05] mb-3 text-balance">
              {selectedCity ? (
                <>
                  <span>{selectedCity} </span>
                  <span className="display-italic text-rose-600">civarındaki</span> şehirler
                </>
              ) : (
                <>
                  Şehrini seç,{' '}
                  <span className="display-italic text-rose-600">yakındakileri</span> keşfet
                </>
              )}
            </h2>
            <p className="text-base md:text-lg text-stone-600 max-w-xl text-pretty">
              {selectedCity
                ? 'Aynı bölgedeki diğer şehirler — düğün hizmetlerini birkaç tıkla karşılaştır.'
                : 'Türkiye genelinde aktif şehirler — kendi bölgendeki en güvenilir düğün hizmetlerini bul.'}
            </p>
          </div>
        </div>

        {/* Cities — max 4 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {visibleCities.map(({ name, score }) => (
            <CityCard
              key={name}
              name={name}
              isSelected={score === 100}
              isNear={score === 50}
              image={CITY_IMAGE_MAP[name]}
              onClick={() => handleCityClick(name)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ──────────────────────────────────────────────────────────
function CityCard({ name, isSelected, isNear, image, onClick }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = image && !imgFailed;

  const watermark   = name.charAt(0).toUpperCase();
  const eyebrowText = isSelected ? 'Seçili Şehir' : isNear ? 'Yakın Şehir' : 'Şehir';

  const gradient = isSelected
    ? 'from-gold-500 via-rose-700 to-ink'
    : 'from-rose-600 via-rose-800 to-ink';

  return (
    <button
      onClick={onClick}
      className={`group relative aspect-[4/5] rounded-2xl overflow-hidden text-left
                  transition-all duration-500 hover:-translate-y-1
                  ${isSelected
                    ? 'shadow-glow-gold ring-1 ring-gold-400/40'
                    : 'shadow-card hover:shadow-card-hover'}
                  isolate`}
    >
      {/* Background image */}
      {showImage && (
        <img
          src={image}
          alt=""
          aria-hidden
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover
                      transition-all duration-700 group-hover:scale-105
                      ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Gradient overlay — multiply when image, solid when not */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${gradient}
                    ${showImage && imgLoaded ? 'mix-blend-multiply opacity-80' : 'opacity-100'}
                    transition-opacity duration-500`}
      />

      {/* Top edge highlight */}
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/15 to-transparent pointer-events-none" />

      {/* Grain */}
      <div className="absolute inset-0 bg-grain opacity-25 mix-blend-overlay pointer-events-none" />

      {/* Bottom darken */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/55 via-black/20 to-transparent pointer-events-none" />

      {/* Big italic letter watermark */}
      <span
        aria-hidden
        className="absolute -bottom-6 -right-3 font-display italic font-light leading-none select-none pointer-events-none
                   text-[9rem] sm:text-[11rem] lg:text-[10rem]
                   text-cream-50/[0.10] group-hover:text-cream-50/[0.18]
                   transition-colors duration-500"
      >
        {watermark}
      </span>

      {/* Content */}
      <div className="relative h-full p-4 sm:p-5 md:p-6 flex flex-col justify-between text-cream-50 z-10">
        <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-widest-2 font-semibold">
          <MapPin size={11} className={isSelected ? 'text-gold-300' : 'text-cream-50/85'} />
          <span className="text-cream-50/95">{eyebrowText}</span>
        </div>

        <div className="drop-shadow-md">
          <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl leading-[1.05] tracking-tighter-2 mb-3">
            {name}
          </h3>
          <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-cream-50/90 group-hover:text-cream-50 transition-colors">
            Hizmetleri gör
            <ArrowUpRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </div>
    </button>
  );
}