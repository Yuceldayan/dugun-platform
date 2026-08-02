import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, Phone, Star, Tag, Clock } from 'lucide-react';
import { businessService } from '../services/businessService';
import { analyticsService } from '../services/analyticsService';
import { getCategoryByType } from '../utils/constants';
import { formatPriceRange, formatRelative } from '../utils/formatters';
import { buildWhatsAppLink, buildTelLink, formatPhoneDisplay } from '../utils/whatsappHelper';
import MediaGallery from '../components/business/MediaGallery';
import AvailabilityBadge from '../components/business/AvailabilityBadge';
import PriceTable from '../components/business/PriceTable';
import WhatsAppButton from '../components/business/WhatsAppButton';
import BusyDatesDisplay from '../components/business/BusyDatesDisplay';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { extractError } from '../services/api';

export default function BusinessDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');

    businessService.getById(id)
      .then((data) => {
        setBusiness(data);
        analyticsService.trackProfileView(id);
      })
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex justify-center items-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="container-x py-20 text-center px-4">
        <h1 className="h-display text-3xl text-maroon-900 mb-3">İşletme bulunamadı</h1>
        <p className="text-maroon-700/70 mb-6">{error || 'Bu işletme yayında değil veya silinmiş.'}</p>
        <button onClick={() => navigate(-1)} className="btn-primary">
          <ChevronLeft size={18} /> Geri Dön
        </button>
      </div>
    );
  }

  const cat = getCategoryByType(business.category);
  const whatsappLink = buildWhatsAppLink(business.whatsapp || business.phone, business.name);
  const telLink = buildTelLink(business.phone || business.whatsapp);
  const isVideoPriority = business.category === 'ARTIST' || business.category === 'PHOTOGRAPHER';

  const handlePhoneClick = () => {
    analyticsService.trackPhoneClick(business.id);
  };

  return (
    <div className="bg-cream-100 pb-24 md:pb-0">

      {/* ── Hero ── */}
      <section className="relative bg-gradient-to-br from-maroon-900 via-terra-700 to-terra-500 text-cream-50 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] bg-kilim" />
        <div className="absolute -top-32 -right-20 w-96 h-96 bg-saffron-500/20 rounded-full blur-3xl" />

        <div className="container-x px-4 sm:px-6 lg:px-12 py-8 md:py-12 relative">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-sm text-cream-50/70 hover:text-cream-50 mb-6 transition-colors"
          >
            <ChevronLeft size={16} /> Geri
          </button>

          <div className="grid md:grid-cols-[1fr_auto] gap-6 md:gap-12 items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="badge bg-cream-50/15 backdrop-blur-sm text-cream-50 border border-cream-50/20">
                  <Tag size={12} />
                  {cat?.label || business.category}
                </span>
                {business.status === 'FEATURED' && (
                  <span className="badge bg-saffron-500 text-maroon-900">
                    <Star size={12} fill="currentColor" /> Öne Çıkan
                  </span>
                )}
                {business.availability?.status && (
                  <AvailabilityBadge status={business.availability.status} size="md" />
                )}
              </div>

              <h1 className="h-display text-4xl md:text-6xl leading-[1.05] mb-3 text-balance">
                {business.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-cream-100/85">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={16} className="text-saffron-400" />
                  {business.cityName}
                  {business.district && business.district !== 'Merkez' && ` · ${business.district}`}
                </span>
                {business.availability?.lastUpdated && (
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <Clock size={14} />
                    {formatRelative(business.availability.lastUpdated)}
                  </span>
                )}
              </div>
            </div>

            <div className="hidden md:flex flex-col items-end gap-3">
              <p className="text-xs uppercase tracking-[0.2em] text-cream-100/60">Fiyat Aralığı</p>
              <p className="font-display text-3xl text-saffron-300 font-medium">
                {formatPriceRange(business.minPrice, business.maxPrice)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body ── */}
      <section className="container-x px-4 sm:px-6 lg:px-12 py-10 md:py-16">
        <div className="grid lg:grid-cols-[1fr_360px] gap-10 lg:gap-14">

          {/* Sol — ana içerik */}
          <div className="space-y-12 min-w-0">

            {/* Hakkında */}
            <div>
              <h2 className="h-display text-2xl text-maroon-900 mb-4">Hakkında</h2>
              <p className="text-base md:text-lg text-maroon-800/85 leading-relaxed whitespace-pre-line">
                {business.description}
              </p>
            </div>

            {/* Galeri */}
            <div>
              <h2 className="h-display text-2xl text-maroon-900 mb-4">Galeri</h2>
              <MediaGallery
                media={business.media || []}
                priority={isVideoPriority ? 'video' : 'photo'}
              />
            </div>

            {/* Hizmetler */}
            {business.serviceTypes?.length > 0 && (
              <div>
                <h2 className="h-display text-2xl text-maroon-900 mb-4">Hizmetler</h2>
                <div className="flex flex-wrap gap-2">
                  {business.serviceTypes.map((s) => (
                    <span
                      key={s.id}
                      className="px-4 py-2 bg-cream-50 border border-cream-300 text-maroon-800 rounded-full text-sm font-medium"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Fiyatlandırma */}
            <div>
              <h2 className="h-display text-2xl text-maroon-900 mb-4">Fiyatlandırma</h2>
              <PriceTable priceInfo={business.priceInfo} />
            </div>

            {/* Dolu Günler — yeni BusyDatesDisplay komponenti */}
            {business.availability?.busyDates?.length > 0 && (
              <div>
                <h2 className="h-display text-2xl text-maroon-900 mb-4">Dolu Günler</h2>
                <BusyDatesDisplay dates={business.availability.busyDates} />
              </div>
            )}
          </div>

          {/* Sağ — sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">

            {/* İletişim kartı */}
            <div className="bg-cream-50 rounded-2xl shadow-card p-6 lg:p-7">
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-terra-600 mb-2">
                İletişime Geç
              </p>
              <h3 className="h-display text-2xl text-maroon-900 mb-1">Şimdi yaz</h3>
              <p className="text-sm text-maroon-700/70 mb-5">
                Aklındaki soruyu sor, fiyatı öğren — direkt{' '}
                {business.name.split(' ').slice(0, 3).join(' ')}.
              </p>

              <div className="space-y-3">
                {whatsappLink && (
                  <WhatsAppButton
                    phoneNumber={business.whatsapp || business.phone}
                    businessName={business.name}
                    businessId={business.id}
                    fullWidth
                    size="lg"
                  />
                )}
                {telLink && (
                  <a
                    href={telLink}
                    className="btn-secondary w-full"
                    onClick={handlePhoneClick}
                  >
                    <Phone size={18} />
                    {formatPhoneDisplay(business.phone)}
                  </a>
                )}
              </div>

              <p className="text-xs text-maroon-700/60 text-center mt-5 italic">
                Rezervasyon yok · Komisyonsuz iletişim
              </p>
            </div>

            {/* Hızlı bilgi kartı */}
            <div className="bg-cream-50 rounded-2xl shadow-soft p-6 lg:p-7">
              <h4 className="h-display text-lg text-maroon-900 mb-4">Hızlı Bilgi</h4>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-maroon-700/60">Kategori</dt>
                  <dd className="font-semibold text-maroon-900">{cat?.label}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-maroon-700/60">Şehir</dt>
                  <dd className="font-semibold text-maroon-900 text-right">
                    {business.cityName}
                    {business.district && business.district !== 'Merkez' && `, ${business.district}`}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-maroon-700/60">Fiyat</dt>
                  <dd className="font-semibold text-terra-700 text-right">
                    {formatPriceRange(business.minPrice, business.maxPrice)}
                  </dd>
                </div>
                {business.availability?.status && (
                  <div className="flex justify-between gap-3 items-center">
                    <dt className="text-maroon-700/60">Müsaitlik</dt>
                    <dd>
                      <AvailabilityBadge status={business.availability.status} size="sm" />
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Mobile sticky WhatsApp bar */}
      {whatsappLink && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-cream-50/95 backdrop-blur-md border-t border-cream-300 p-4 safe-bottom shadow-card-hover">
          <WhatsAppButton
            phoneNumber={business.whatsapp || business.phone}
            businessName={business.name}
            businessId={business.id}
            fullWidth
            size="lg"
          />
        </div>
      )}
    </div>
  );
}