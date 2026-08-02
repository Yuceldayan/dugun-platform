import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { businessService } from '../../services/businessService';
import BusinessCard from '../business/BusinessCard';
import LoadingSpinner from '../common/LoadingSpinner';

export default function FeaturedSection() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    businessService.getFeatured()
      .then(setBusinesses)
      .catch(() => setBusinesses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section-pad bg-gradient-to-b from-cream-100 to-cream-50">
      <div className="container-x">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-saffron-500" />
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-terra-600">
                Öne Çıkanlar
              </p>
            </div>
            <h2 className="h-display text-3xl md:text-5xl text-maroon-900 leading-tight mb-3">
              Bu ay <span className="italic text-saffron-600">tercih edilenler</span>
            </h2>
            <p className="text-base md:text-lg text-maroon-700/70">
              Editör ekibimizin seçtiği, gelin adaylarının en çok beğendiği işletmeler.
            </p>
          </div>

          <Link
            to="/kategori/sanatcilar"
            className="self-start md:self-end inline-flex items-center gap-1.5 text-sm font-semibold text-terra-600 hover:text-terra-700 hover:gap-2.5 transition-all"
          >
            Hepsini Gör
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : businesses.length === 0 ? (
          <div className="py-16 text-center bg-cream-100 rounded-2xl">
            <Sparkles size={32} className="mx-auto text-cream-400 mb-3" />
            <p className="text-maroon-700/60">Henüz öne çıkan işletme yok</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {businesses.slice(0, 6).map(b => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
