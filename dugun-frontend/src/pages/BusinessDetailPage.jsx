import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin, Phone, Star, Tag, Clock } from 'lucide-react';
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
      <div className="container-x px-4 sm:px-6 py-20 text-center">
        <p className="eyebrow eyebrow-center mb-3">Hata</p>
        <h1 className="h-display text-3xl md:text-4xl text-ink mb-3">İşletme bulunamadı</h1>
        <p className="text-stone-600 mb-8 max-w-md mx-auto">
          {error || 'Bu işletme yayında değil veya silinmiş olabilir.'}
        </p>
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
    <div className="bg-cream-50 pb-24 lg:pb-0">

      {/* ─── Editorial light hero ─── */}
      <section className="relative bg-cream-100 border-b border-stone-200 overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm opacity-70 pointer-events-none" />

        <div className="container-x px-4 sm:px-6 lg:px-12 py-8 md:py-12 relative">

          {/* Top row: back + breadcrumb */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1 text-sm text-stone-600 hover:text-rose-600 transition-colors"
            >
              <ChevronLeft size={16} /> Geri
            </button>
            <nav className="hidden sm:flex items-center gap-1.5 text-sm text-stone-500">
              <Link to="/" className="hover:text-rose-600 transition-colors">Ana Sayfa</Link>
              <ChevronRight size={14} className="text-stone-300" />
              {cat && (
                <>
                  <Link to={`/kategori/${cat.slug}`} className="hover:text-rose-600 transition-colors">
                    {cat.labelPlural}
                  </Link>
                  <ChevronRight size={14} className="text-stone-300" />
                </>
              )}
              <span className="text-ink truncate max-w-[180px]">{business.name}</span>
            </nav>
          </div>

          <div className="grid md:grid-cols-[1fr_auto] gap-6 md:gap-12 items-end">

            {/* Left — title block */}
            <div className="min-w-0">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="badge badge-soft">
                  <Tag size={12} />
                  {cat?.label || business.category}
                </span>
                {business.status === 'FEATURED' && (
                  <span className="badge badge-gold">
                    <Star size={12} fill="currentColor" /> Öne Çıkan
                  </span>
                )}
                {business.availability?.status && (
                  <AvailabilityBadge status={business.availability.status} size="md" />
                )}
              </div>

              {/* Title */}
              <h1 className="h-display text-display-md lg:text-display-lg text-ink leading-[1.05] mb-4 text-balance">
                {business.name}
              </h1>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-stone-600 text-sm md:text-base">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={16} className="text-rose-500" />
                  <span className="text-ink font-medium">{business.cityName}</span>
                  {business.district && business.district !== 'Merkez' && (
                    <span className="text-stone-500">· {business.district}</span>
                  )}
                </span>
                {business.availability?.lastUpdated && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
                    <Clock size={13} />
                    Güncel: {formatRelative(business.availability.lastUpdated)}
                  </span>
                )}
              </div>
            </div>

            {/* Right — price */}
            <div className="hidden md:flex flex-col items-end gap-2 shrink-0 pl-6 border-l border-stone-200">
              <p className="text-[11px] uppercase tracking-widest-2 font-semibold text-stone-500">
                Fiyat Aralığı
              </p>
              <p className="font-display text-3xl xl:text-4xl text-ink leading-none">
                {formatPriceRange(business.minPrice, business.maxPrice)}
              </p>
            </div>
          </div>

          {/* Mobile price inline */}
          <div className="md:hidden mt-5 pt-5 border-t border-stone-200 flex items-baseline justify-between">
            <p className="text-[11px] uppercase tracking-widest-2 font-semibold text-stone-500">
              Fiyat Aralığı
            </p>
            <p className="font-display text-2xl text-ink leading-none">
              {formatPriceRange(business.minPrice, business.maxPrice)}
            </p>
          </div>
        </div>
      </section>

      {/* ─── Body ─── */}
      <section className="container-x px-4 sm:px-6 lg:px-12 py-10 md:py-14 lg:py-16">
        <div className="grid lg:grid-cols-[1fr_360px] gap-10 lg:gap-12 xl:gap-16">

          {/* ─── Main content ─── */}
          <div className="space-y-12 md:space-y-16 min-w-0">

            {/* Hakkında */}
            <Section title="Hakkında">
              <p className="text-base md:text-lg text-stone-700 leading-relaxed whitespace-pre-line max-prose text-pretty">
                {business.description}
              </p>
            </Section>

            {/* Galeri */}
            <Section title="Galeri">
              <MediaGallery
                media={business.media || []}
                priority={isVideoPriority ? 'video' : 'photo'}
              />
            </Section>

            {/* Hizmetler */}
            {business.serviceTypes?.length > 0 && (
              <Section title="Hizmetler">
                <div className="flex flex-wrap gap-2">
                  {business.serviceTypes.map((s) => (
                    <span key={s.id} className="pill">{s.name}</span>
                  ))}
                </div>
              </Section>
            )}

            {/* Fiyatlandırma */}
            <Section title="Fiyatlandırma">
              <PriceTable priceInfo={business.priceInfo} />
            </Section>

            {/* Dolu Günler */}
            {business.availability?.busyDates?.length > 0 && (
              <Section title="Dolu Günler" subtitle="Bu tarihler rezerve edilmiş, müsait değil.">
                <BusyDatesDisplay dates={business.availability.busyDates} />
              </Section>
            )}
          </div>

          {/* ─── Sidebar ─── */}
          <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">

            {/* Contact card */}
            <div className="bg-white rounded-2xl shadow-card border border-stone-200/70 p-6 lg:p-7">
              <p className="eyebrow mb-2">İletişime Geç</p>
              <h3 className="h-display text-2xl text-ink mb-1.5">
                Şimdi <span className="display-italic text-rose-600">yaz</span>
              </h3>
              <p className="text-sm text-stone-600 mb-5 text-pretty">
                Aklındaki soruyu sor, fiyatı öğren — direkt {business.name.split(' ').slice(0, 3).join(' ')}.
              </p>

              <div className="space-y-2.5">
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

              <p className="text-[11px] text-stone-500 text-center mt-5 italic">
                Rezervasyon yok · Komisyonsuz iletişim
              </p>
            </div>

            {/* Quick info */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 lg:p-7">
              <p className="eyebrow mb-4">Hızlı Bilgi</p>
              <dl className="space-y-3 text-sm">
                <InfoRow label="Kategori" value={cat?.label} />
                <InfoRow
                  label="Şehir"
                  value={
                    <>
                      {business.cityName}
                      {business.district && business.district !== 'Merkez' && `, ${business.district}`}
                    </>
                  }
                />
                <InfoRow
                  label="Fiyat"
                  value={<span className="text-rose-700">{formatPriceRange(business.minPrice, business.maxPrice)}</span>}
                />
                {business.availability?.status && (
                  <div className="flex justify-between gap-3 items-center pt-1">
                    <dt className="text-stone-500">Müsaitlik</dt>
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

      {/* ─── Mobile sticky WhatsApp bar ─── */}
      {whatsappLink && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 backdrop-cream border-t border-stone-200 px-4 py-3 pb-safe shadow-lift">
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

// ──────────────────────────────────────────────────────────
// Reusable section header
// ──────────────────────────────────────────────────────────
function Section({ title, subtitle, children }) {
  return (
    <div>
      <div className="flex items-baseline gap-3 mb-5">
        <h2 className="h-display text-2xl md:text-3xl text-ink">{title}</h2>
        <div className="flex-1 h-px bg-stone-200 translate-y-[-4px]" />
      </div>
      {subtitle && <p className="text-sm text-stone-500 mb-4 -mt-3">{subtitle}</p>}
      {children}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between gap-3 items-baseline">
      <dt className="text-stone-500 shrink-0">{label}</dt>
      <dd className="font-semibold text-ink text-right text-pretty">{value}</dd>
    </div>
  );
}