import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Image, Calendar, DollarSign, ListChecks, ExternalLink, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AvailabilityBadge from '../../components/business/AvailabilityBadge';
import { extractError } from '../../services/api';
import { getCategoryByType } from '../../utils/constants';

export default function VendorDashboard() {
  const location = useLocation();
  const showWelcome = location.state?.welcome;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    vendorService.getMe()
      .then(setProfile)
      .catch(err => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <VendorLayout><div className="py-20 flex justify-center"><LoadingSpinner /></div></VendorLayout>;
  }

  if (error) {
    return (
      <VendorLayout title="Panel">
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800">{error}</div>
      </VendorLayout>
    );
  }

  if (!profile) return null;

  const cat = getCategoryByType(profile.category);

  // Tamamlanma yüzdesi (kabaca)
  const checks = [
    { label: 'Görsel (thumbnail)', done: !!profile.thumbnailUrl, link: '/panel/medya' },
    { label: 'Telefon veya WhatsApp', done: !!(profile.phone || profile.whatsapp), link: '/panel/profil' },
    { label: 'Açıklama (≥20 karakter)', done: profile.description?.length >= 20, link: '/panel/profil' },
    { label: 'Fotoğraf (en az 1)', done: (profile.media || []).some(m => m.type === 'PHOTO'), link: '/panel/medya' },
    { label: 'Fiyat bilgisi', done: !!profile.priceInfo, link: '/panel/fiyatlar' },
    { label: 'Hizmet türleri', done: (profile.serviceTypes || []).length > 0, link: '/panel/hizmetler' },
  ];

  // Sanatçı/Fotoğrafçı için video şart
  if (profile.category === 'ARTIST' || profile.category === 'PHOTOGRAPHER') {
    checks.push({
      label: 'Video (en az 1)',
      done: (profile.media || []).some(m => m.type === 'VIDEO'),
      link: '/panel/medya',
    });
  }

  const doneCount = checks.filter(c => c.done).length;
  const percent = Math.round((doneCount / checks.length) * 100);

  return (
    <VendorLayout
      title="Hoş geldin"
      subtitle={profile.name}
      action={
        <Link to={`/isletme/${profile.id}`} className="btn-secondary">
          <ExternalLink size={16} /> Profili Görüntüle
        </Link>
      }
    >
      {showWelcome && (
        <div className="mb-6 p-5 bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 rounded-2xl flex items-start gap-3">
          <Sparkles className="text-emerald-600 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-emerald-900">İşletmen kaydedildi 🎉</h3>
            <p className="text-sm text-emerald-800 mt-0.5">
              Profilini tamamlamak için aşağıdaki kontrol listesini takip et.
              Tüm zorunlu alanları doldurduktan sonra admin onayıyla yayına alınacaksın.
            </p>
          </div>
        </div>
      )}

      {/* Status overview */}
      <div className="grid md:grid-cols-3 gap-5 mb-6">
        {/* Profile completion */}
        <div className="bg-cream-50 rounded-2xl shadow-soft p-6 md:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="h-display text-xl text-maroon-900">Profil Tamamlanma</h3>
            <span className={`font-display text-3xl font-medium ${percent === 100 ? 'text-emerald-600' : 'text-terra-600'}`}>
              %{percent}
            </span>
          </div>
          <div className="h-2 bg-cream-200 rounded-full overflow-hidden mb-5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                percent === 100 ? 'bg-emerald-500' : 'bg-terra-500'
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <ul className="space-y-2">
            {checks.map((c, i) => (
              <li key={i}>
                <Link
                  to={c.link}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-cream-100 transition-colors group"
                >
                  {c.done ? (
                    <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />
                  ) : (
                    <AlertCircle size={18} className="text-rose-400 flex-shrink-0" />
                  )}
                  <span className={`text-sm ${c.done ? 'text-maroon-700/60' : 'text-maroon-900 font-medium'}`}>
                    {c.label}
                  </span>
                  <ExternalLink size={12} className="ml-auto text-maroon-700/30 group-hover:text-terra-500 transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Status card */}
        <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
          <h3 className="h-display text-xl text-maroon-900 mb-4">Durum</h3>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-maroon-700/60">Kategori</dt>
              <dd className="font-semibold text-maroon-900">{cat?.label}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-maroon-700/60">Şehir</dt>
              <dd className="font-semibold text-maroon-900">{profile.cityName}</dd>
            </div>
            <div className="flex justify-between items-center">
              <dt className="text-maroon-700/60">Yayın</dt>
              <dd>
                <span className={`badge ${
                  profile.status === 'ACTIVE' || profile.status === 'FEATURED'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-cream-200 text-maroon-700'
                }`}>
                  {profile.status === 'ACTIVE' && 'Aktif'}
                  {profile.status === 'FEATURED' && '⭐ Öne Çıkan'}
                  {profile.status === 'PASSIVE' && 'Onay Bekliyor'}
                </span>
              </dd>
            </div>
            {profile.availability?.status && (
              <div className="flex justify-between items-center">
                <dt className="text-maroon-700/60">Müsaitlik</dt>
                <dd>
                  <AvailabilityBadge status={profile.availability.status} size="sm" />
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Quick actions grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickLink to="/panel/profil" icon={<User />} label="Profili Düzenle" desc="İsim, telefon, açıklama" />
        <QuickLink to="/panel/medya" icon={<Image />} label="Foto & Video" desc="Galeri yönet" />
        <QuickLink to="/panel/musaitlik" icon={<Calendar />} label="Müsaitlik" desc="Dolu günleri ekle" />
        <QuickLink to="/panel/fiyatlar" icon={<DollarSign />} label="Fiyatlar" desc="Düğün, nişan, eğlence" />
        <QuickLink to="/panel/hizmetler" icon={<ListChecks />} label="Hizmetler" desc="Hizmet türlerini düzenle" />
      </div>
    </VendorLayout>
  );
}

function QuickLink({ to, icon, label, desc }) {
  return (
    <Link
      to={to}
      className="bg-cream-50 rounded-2xl shadow-soft p-5 hover:shadow-card hover:-translate-y-0.5 transition-all group"
    >
      <div className="w-10 h-10 rounded-xl bg-terra-50 text-terra-500 flex items-center justify-center mb-3 group-hover:bg-terra-500 group-hover:text-cream-50 transition-colors">
        {icon}
      </div>
      <h4 className="font-semibold text-maroon-900">{label}</h4>
      <p className="text-xs text-maroon-700/60 mt-0.5">{desc}</p>
    </Link>
  );
}
