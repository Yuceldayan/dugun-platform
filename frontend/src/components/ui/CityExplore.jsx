import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { useCities } from '../../store/CityContext';

const CITY_DATA = [
  {
    name: 'Van',
    tagline: 'Gölün ışığında, kahvenin tadında',
    bg: 'from-blue-500/90 via-terra-600/85 to-maroon-800/90',
    accent: '#7DD3FC',
  },
  {
    name: 'Hakkari',
    tagline: 'Dağların heybetinde, halayın coşkusunda',
    bg: 'from-saffron-600/90 via-terra-600/85 to-maroon-800/90',
    accent: '#F59E0B',
  },
  {
    name: 'Şırnak',
    tagline: 'Sınırların ötesinde, bereketin sofrasında',
    bg: 'from-sage-600/90 via-terra-600/85 to-maroon-800/90',
    accent: '#84CC16',
  },
];

export default function CityExplore() {
  const { setSelectedCity } = useCities();
  const navigate = useNavigate();

  const handleCityClick = (cityName) => {
    setSelectedCity(cityName);
    navigate('/kategori/sanatcilar');
  };

  return (
    <section className="section-pad">
      <div className="container-x">
        {/* Header */}
        <div className="max-w-2xl mb-10 md:mb-14">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-terra-600 mb-3">
            — Şehirler —
          </p>
          <h2 className="h-display text-3xl md:text-5xl text-maroon-900 leading-tight mb-3">
            Şehrini seç, <span className="italic text-terra-600">keşfet</span>
          </h2>
          <p className="text-base md:text-lg text-maroon-700/70">
            Doğu Anadolu&apos;nun üç güzide şehri — her birinin kendine has hizmetleriyle.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {CITY_DATA.map((city, idx) => (
            <button
              key={city.name}
              onClick={() => handleCityClick(city.name)}
              className="group relative aspect-[4/5] md:aspect-[3/4] rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-1 text-left"
            >
              {/* Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${city.bg}`} />

              {/* Decorative mountain pattern */}
              <svg className="absolute bottom-0 left-0 right-0 w-full opacity-30 group-hover:opacity-50 transition-opacity" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,200 L0,140 L60,80 L120,120 L180,60 L240,100 L300,40 L360,90 L400,70 L400,200 Z" fill={city.accent} fillOpacity="0.4"/>
                <path d="M0,200 L0,160 L80,110 L160,140 L240,90 L320,130 L400,100 L400,200 Z" fill={city.accent} fillOpacity="0.6"/>
              </svg>

              {/* Big city name watermark */}
              <span className="absolute -bottom-4 -right-2 font-display text-[160px] md:text-[180px] leading-none font-light text-cream-50/10 select-none pointer-events-none">
                {idx + 1}
              </span>

              {/* Content */}
              <div className="relative h-full p-6 md:p-8 flex flex-col justify-between text-cream-50">
                <div className="flex items-center gap-2">
                  <MapPin size={18} className="text-saffron-400" />
                  <span className="text-xs uppercase tracking-[0.2em] font-semibold">
                    Şehir
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-4xl md:text-5xl font-medium leading-none mb-3">
                    {city.name}
                  </h3>
                  <p className="text-sm md:text-base text-cream-50/80 italic mb-5 max-w-[18ch]">
                    {city.tagline}
                  </p>
                  <div className="inline-flex items-center gap-2 text-sm font-semibold border-b border-cream-50/40 pb-1 group-hover:border-cream-50 group-hover:gap-3 transition-all">
                    Hizmetleri Gör
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
