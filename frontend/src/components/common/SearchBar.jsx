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
      // Sadece şehir seçildi → ilk kategori veya tüm liste
      // En çok aranan ARTIST'e gidelim ya da hepsi sayfasına
      navigate('/kategori/sanatcilar');
    } else {
      navigate('/kategori/sanatcilar');
    }
  };

  if (variant === 'compact') {
    return (
      <div className="bg-cream-50 rounded-2xl shadow-card p-3 md:p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2 md:gap-3 items-center">
        <SelectField
          icon={<MapPin size={18} className="text-terra-500" />}
          value={city}
          onChange={setCity}
          placeholder="Şehir Seç"
          options={[{ value: '', label: 'Tüm Şehirler' }, ...cityNames.map(c => ({ value: c, label: c }))]}
        />
        <SelectField
          icon={<Search size={18} className="text-terra-500" />}
          value={category}
          onChange={setCategory}
          placeholder="Kategori"
          options={[{ value: '', label: 'Tüm Kategoriler' }, ...CATEGORIES.map(c => ({ value: c.type, label: c.label }))]}
        />
        <button
          onClick={handleSearch}
          className="btn-primary w-full md:w-auto md:px-8"
        >
          <Search size={18} />
          Ara
        </button>
      </div>
    );
  }

  // Hero variant — large, prominent
  return (
    <div className="bg-cream-50/95 backdrop-blur-md rounded-2xl shadow-card p-4 md:p-5 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-center">
      <SelectField
        icon={<MapPin size={20} className="text-terra-500" />}
        value={city}
        onChange={setCity}
        placeholder="Şehir Seç"
        options={[{ value: '', label: 'Tüm Şehirler' }, ...cityNames.map(c => ({ value: c, label: c }))]}
        big
      />
      <SelectField
        icon={<Search size={20} className="text-terra-500" />}
        value={category}
        onChange={setCategory}
        placeholder="Ne arıyorsun?"
        options={[{ value: '', label: 'Tüm Kategoriler' }, ...CATEGORIES.map(c => ({ value: c.type, label: c.label }))]}
        big
      />
      <button
        onClick={handleSearch}
        className="bg-terra-500 hover:bg-terra-600 active:scale-[0.98] text-cream-50 font-semibold rounded-xl px-8 py-4 transition-all flex items-center justify-center gap-2 shadow-soft hover:shadow-card"
      >
        <Search size={20} />
        <span>Hizmet Bul</span>
      </button>
    </div>
  );
}

function SelectField({ icon, value, onChange, placeholder, options, big = false }) {
  return (
    <div className={`relative flex items-center gap-3 px-4 ${big ? 'py-4' : 'py-3'} bg-cream-50 hover:bg-cream-100 transition-colors rounded-xl border border-cream-300`}>
      <span className="flex-shrink-0">{icon}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 bg-transparent outline-none text-maroon-900 font-medium appearance-none cursor-pointer pr-6"
      >
        <option value="" disabled hidden>{placeholder}</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      <ChevronDown size={16} className="absolute right-3 text-maroon-700/40 pointer-events-none" />
    </div>
  );
}
