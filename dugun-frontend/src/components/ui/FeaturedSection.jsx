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
    <section className="section-pad bg-cream-100 border-y border-stone-200">
      <div className="container-x">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">
              <Sparkles size={12} className="text-gold-500" />
              Öne Çıkanlar
            </p>
            <h2 className="h-display text-display-sm lg:text-display-md text-ink leading-[1.05] mb-3 text-balance">
              Bu ay <span className="display-italic text-gold-600">tercih edilenler</span>
            </h2>
            <p className="text-base md:text-lg text-stone-600 max-w-xl text-pretty">
              Editör ekibimizin seçtiği, en çok tercih edilen işletmeler.
            </p>
          </div>

          <Link
            to="/kategori/sanatcilar"
            className="self-start md:self-end inline-flex items-center gap-1.5 text-sm font-semibold text-rose-700 hover:text-rose-600 group transition-colors"
          >
            Hepsini Gör
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : businesses.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-stone-200">
            <Sparkles size={28} className="mx-auto text-stone-300 mb-3" strokeWidth={1.5} />
            <p className="text-stone-500 text-sm">Henüz öne çıkan işletme yok</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
            {businesses.slice(0, 6).map(b => (
              <div key={b.id} className="min-w-0">
                <BusinessCard business={b} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}