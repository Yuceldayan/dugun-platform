import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, ChevronDown } from 'lucide-react';
import { CATEGORIES, getCategorySlug } from '../../utils/constants';
import { useCities } from '../../store/CityContext';

export default function SearchBar({ variant = 'hero' }) {
  const navigate = useNavigate();
  const { cityNames, selectedCity, setSelectedCity } = useCities();
  const [city, setCity] = useState(selectedCity || '');
  const [category, setCategory] = useState('');

  const handleSearch = () => {
    if (city) setSelectedCity(city);

    if (category) {
      const slug = getCategorySlug(category);
      navigate(`/kategori/${slug}`);
    } else if (city) {
      navigate('/kategori/sanatcilar');
    } else {
      navigate('/kategori/sanatcilar');
    }
  };

  const cityOptions = [
    { value: '', label: 'Tüm Şehirler' },
    ...cityNames.map(c => ({ value: c, label: c })),
  ];
  const categoryOptions = [
    { value: '', label: 'Tüm Kategoriler' },
    ...CATEGORIES.map(c => ({ value: c.type, label: c.label })),
  ];

  // ─── Compact variant ───
  if (variant === 'compact') {
    return (
      <div className="bg-white rounded-2xl shadow-soft border border-stone-200 p-2 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-1.5 md:gap-2 items-stretch">
        <SelectField
          icon={<MapPin size={17} className="text-rose-500" />}
          value={city}
          onChange={setCity}
          placeholder="Şehir Seç"
          options={cityOptions}
        />
        <DividerOrSeparator />
        <SelectField
          icon={<Search size={17} className="text-rose-500" />}
          value={category}
          onChange={setCategory}
          placeholder="Kategori"
          options={categoryOptions}
        />
        <button
          onClick={handleSearch}
          className="bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-cream-50 font-semibold rounded-xl px-5 py-3 transition-all flex items-center justify-center gap-2 shadow-soft"
        >
          <Search size={16} />
          Ara
        </button>
      </div>
    );
  }

  // ─── Hero variant — large, prominent ───
  return (
    <div className="bg-white rounded-2xl shadow-card border border-stone-200/60 p-2 sm:p-2.5
                    grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto] gap-2 md:gap-0 items-stretch">

      <SelectField
        icon={<MapPin size={20} className="text-rose-500" />}
        value={city}
        onChange={setCity}
        placeholder="Şehir Seç"
        options={cityOptions}
        big
      />

      <Divider />

      <SelectField
        icon={<Search size={20} className="text-rose-500" />}
        value={category}
        onChange={setCategory}
        placeholder="Ne arıyorsun?"
        options={categoryOptions}
        big
      />

      <button
        onClick={handleSearch}
        className="md:ml-2 bg-rose-500 hover:bg-rose-600 active:scale-[0.98]
                   text-cream-50 font-semibold rounded-xl px-6 md:px-7 py-3.5 md:py-4
                   transition-all flex items-center justify-center gap-2
                   shadow-soft hover:shadow-card whitespace-nowrap"
      >
        <Search size={18} strokeWidth={2.25} />
        <span>Hizmet Bul</span>
      </button>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Field
// ──────────────────────────────────────────────────────────
function SelectField({ icon, value, onChange, placeholder, options, big = false }) {
  return (
    <div className={`relative flex items-center gap-3 px-3.5 ${big ? 'py-3.5 md:py-4' : 'py-3'}
                     rounded-xl hover:bg-cream-50 transition-colors group`}>
      <span className="flex-shrink-0">{icon}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 bg-transparent outline-none text-ink font-medium
                   appearance-none cursor-pointer pr-6 truncate"
      >
        <option value="" disabled hidden>{placeholder}</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown size={16}
                   className="absolute right-3 text-stone-400 group-hover:text-rose-500
                              transition-colors pointer-events-none" />
    </div>
  );
}

// Vertical divider (md+ only) — between the two select fields
function Divider() {
  return (
    <div aria-hidden className="hidden md:block self-stretch py-3">
      <div className="w-px h-full bg-stone-200" />
    </div>
  );
}

// Mobile horizontal divider for compact (between fields when stacked)
function DividerOrSeparator() {
  return (
    <div aria-hidden className="md:hidden h-px bg-stone-100 mx-3" />
  );
}