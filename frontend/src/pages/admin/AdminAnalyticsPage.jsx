import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  MessageCircle,
  Phone,
  TrendingUp,
  ArrowUpRight,
  ChevronDown,
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';
import { extractError } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// Zaman filtresi seçenekleri
const PERIOD_OPTIONS = [
  { label: 'Tüm Zamanlar', value: 0 },
  { label: 'Son 7 Gün',    value: 7 },
  { label: 'Son 30 Gün',   value: 30 },
  { label: 'Son 90 Gün',   value: 90 },
];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState([]);
  const [period, setPeriod] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortKey, setSortKey] = useState('totalProfileViews');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    setLoading(true);
    setError('');
    analyticsService.getSummary(period)
      .then(setData)
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [period]);

  // Sıralama
  const sorted = [...data].sort((a, b) => {
    const av = a[sortKey] ?? 0;
    const bv = b[sortKey] ?? 0;
    return sortDir === 'desc' ? bv - av : av - bv;
  });

  // Toplam kartlar için aggregate
  const totals = data.reduce(
    (acc, r) => {
      acc.views    += r.totalProfileViews   ?? r.last30dProfileViews   ?? 0;
      acc.whatsapp += r.totalWhatsappClicks ?? r.last30dWhatsappClicks ?? 0;
      acc.phone    += r.totalPhoneClicks    ?? r.last30dPhoneClicks    ?? 0;
      return acc;
    },
    { views: 0, whatsapp: 0, phone: 0 }
  );

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  // Period'a göre hangi field'ları göstereceğiz
  const isAllTime = period === 0;
  const vField  = isAllTime ? 'totalProfileViews'   : 'last30dProfileViews';
  const wField  = isAllTime ? 'totalWhatsappClicks'  : 'last30dWhatsappClicks';
  const pField  = isAllTime ? 'totalPhoneClicks'     : 'last30dPhoneClicks';

  return (
    <AdminLayout
      title="Analytics"
      subtitle="İşletme bazlı tıklama ve görüntüleme istatistikleri"
    >
      <div className="space-y-6">

        {/* ── Filtre ── */}
        <div className="flex items-center gap-3 flex-wrap">
          {PERIOD_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setPeriod(opt.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                period === opt.value
                  ? 'bg-maroon-900 text-cream-50'
                  : 'bg-cream-50 text-maroon-700 hover:bg-cream-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* ── Özet kartlar ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SummaryCard
            icon={<Eye size={20} />}
            label="Toplam Görüntülenme"
            value={totals.views}
            color="text-sky-600"
            bg="bg-sky-50"
          />
          <SummaryCard
            icon={<MessageCircle size={20} />}
            label="WhatsApp Tıklama"
            value={totals.whatsapp}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
          <SummaryCard
            icon={<Phone size={20} />}
            label="Telefon Tıklama"
            value={totals.phone}
            color="text-terra-600"
            bg="bg-terra-50"
          />
        </div>

        {/* ── Tablo ── */}
        {loading ? (
          <div className="py-20 flex justify-center"><LoadingSpinner /></div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-center text-sm">
            {error}
          </div>
        ) : sorted.length === 0 ? (
          <div className="bg-cream-50 rounded-2xl p-10 text-center text-maroon-700/60">
            <TrendingUp size={32} className="mx-auto mb-3 opacity-40" />
            Henüz analytics verisi yok.
          </div>
        ) : (
          <div className="bg-cream-50 rounded-2xl shadow-soft overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cream-200 text-xs uppercase tracking-wide text-maroon-700/60">
                    <th className="text-left px-5 py-4 font-semibold">İşletme</th>
                    <SortHeader
                      label="Görüntülenme"
                      sortKey={vField}
                      current={sortKey}
                      dir={sortDir}
                      onSort={handleSort}
                      icon={<Eye size={13} />}
                    />
                    <SortHeader
                      label="WhatsApp"
                      sortKey={wField}
                      current={sortKey}
                      dir={sortDir}
                      onSort={handleSort}
                      icon={<MessageCircle size={13} />}
                    />
                    <SortHeader
                      label="Telefon"
                      sortKey={pField}
                      current={sortKey}
                      dir={sortDir}
                      onSort={handleSort}
                      icon={<Phone size={13} />}
                    />
                    <th className="px-5 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-100">
                  {sorted.map((row) => (
                    <tr key={row.businessId} className="hover:bg-cream-100/60 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-maroon-900 leading-tight">
                          {row.businessName}
                        </p>
                        <p className="text-xs text-maroon-700/50 mt-0.5">ID: {row.businessId}</p>
                      </td>
                      <StatCell value={row[vField]} color="text-sky-700" />
                      <StatCell value={row[wField]} color="text-emerald-700" />
                      <StatCell value={row[pField]} color="text-terra-700" />
                      <td className="px-5 py-4">
                        <Link
                          to={`/admin/isletme/${row.businessId}/duzenle`}
                          className="inline-flex items-center gap-1 text-xs text-maroon-700 hover:text-maroon-900 font-medium"
                        >
                          Detay <ArrowUpRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

// ── Alt bileşenler ──────────────────────────────────────────────────────────

function SummaryCard({ icon, label, value, color, bg }) {
  return (
    <div className="bg-cream-50 rounded-2xl shadow-soft p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${bg} ${color} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-maroon-700/60 font-medium uppercase tracking-wide">{label}</p>
        <p className={`text-2xl font-display font-semibold ${color}`}>
          {value.toLocaleString('tr-TR')}
        </p>
      </div>
    </div>
  );
}

function SortHeader({ label, sortKey, current, dir, onSort, icon }) {
  const isActive = current === sortKey;
  return (
    <th className="px-5 py-4">
      <button
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1.5 font-semibold hover:text-maroon-900 transition-colors ${
          isActive ? 'text-maroon-900' : ''
        }`}
      >
        {icon}
        {label}
        <ChevronDown
          size={12}
          className={`transition-transform ${isActive && dir === 'asc' ? 'rotate-180' : ''}`}
        />
      </button>
    </th>
  );
}

function StatCell({ value, color }) {
  return (
    <td className="px-5 py-4">
      <span className={`font-semibold text-base ${color}`}>
        {(value ?? 0).toLocaleString('tr-TR')}
      </span>
    </td>
  );
}