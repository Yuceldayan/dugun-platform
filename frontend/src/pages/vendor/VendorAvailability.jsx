import { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Save, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { vendorService } from '../../services/vendorService';
import { availabilityService } from '../../services/availabilityService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { extractError } from '../../services/api';
import { useAuth } from '../../store/AuthContext';
import { AVAILABILITY_STATUS } from '../../utils/constants';

// ─── Sabitler ────────────────────────────────────────────────────────────────

const TR_MONTHS = [
  'Ocak','Şubat','Mart','Nisan','Mayıs','Haziran',
  'Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık',
];
const TR_DAYS = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];

// ─── Yardımcılar ─────────────────────────────────────────────────────────────

function toDateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return { y, m: m - 1, d };
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// "2026-05-08" → "8 Mayıs 2026"
function formatTR(str) {
  const { y, m, d } = parseDate(str);
  return `${d} ${TR_MONTHS[m]} ${y}`;
}

// Ayın ilk gününün pazartesiye göre offset'i (0=Pzt)
function monthStartOffset(y, m) {
  const day = new Date(y, m, 1).getDay(); // 0=Paz
  return (day === 0 ? 6 : day - 1);
}

function daysInMonth(y, m) {
  return new Date(y, m + 1, 0).getDate();
}

// Dolu günleri aya göre grupla: { "2026-05": ["2026-05-08", ...] }
function groupByMonth(dates) {
  const groups = {};
  [...dates].sort().forEach(d => {
    const key = d.slice(0, 7); // "YYYY-MM"
    if (!groups[key]) groups[key] = [];
    groups[key].push(d);
  });
  return groups;
}

// ─── Mini Takvim ─────────────────────────────────────────────────────────────

function MiniCalendar({ busyDates, onToggle }) {
  const today = new Date();
  const [viewY, setViewY] = useState(today.getFullYear());
  const [viewM, setViewM] = useState(today.getMonth());

  const busySet = new Set(busyDates);
  const todayStr_ = todayStr();

  const prevMonth = () => {
    if (viewM === 0) { setViewY(y => y - 1); setViewM(11); }
    else setViewM(m => m - 1);
  };
  const nextMonth = () => {
    if (viewM === 11) { setViewY(y => y + 1); setViewM(0); }
    else setViewM(m => m + 1);
  };

  const offset  = monthStartOffset(viewY, viewM);
  const numDays = daysInMonth(viewY, viewM);
  const cells   = Array.from({ length: offset + numDays }, (_, i) =>
    i < offset ? null : i - offset + 1
  );

  return (
    <div className="select-none">
      {/* Navigasyon */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={prevMonth}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-maroon-700 hover:bg-cream-200 transition-colors"
          aria-label="Önceki ay"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-display text-lg text-maroon-900 tracking-tight">
          {TR_MONTHS[viewM]} {viewY}
        </span>
        <button
          onClick={nextMonth}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-maroon-700 hover:bg-cream-200 transition-colors"
          aria-label="Sonraki ay"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Gün başlıkları */}
      <div className="grid grid-cols-7 mb-2">
        {TR_DAYS.map(d => (
          <div key={d} className="text-center text-[11px] font-semibold text-maroon-700/40 uppercase tracking-wide py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Günler */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;

          const str      = toDateStr(viewY, viewM, day);
          const isPast   = str < todayStr_;
          const isBusy   = busySet.has(str);
          const isToday  = str === todayStr_;

          return (
            <button
              key={str}
              onClick={() => !isPast && onToggle(str)}
              disabled={isPast}
              className={`
                relative mx-auto flex items-center justify-center
                w-9 h-9 rounded-xl text-sm font-medium transition-all duration-150
                ${isPast
                  ? 'text-maroon-900/20 cursor-not-allowed'
                  : isBusy
                    ? 'bg-rose-500 text-white shadow-md hover:bg-rose-600 scale-105'
                    : isToday
                      ? 'bg-maroon-900 text-cream-50 hover:bg-maroon-800'
                      : 'text-maroon-900 hover:bg-cream-200'
                }
              `}
              aria-label={`${day} ${TR_MONTHS[viewM]}`}
              aria-pressed={isBusy}
            >
              {day}
              {isBusy && (
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-rose-300 rounded-full border border-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Lejant */}
      <div className="flex items-center gap-4 mt-5 pt-4 border-t border-cream-200">
        <span className="flex items-center gap-1.5 text-xs text-maroon-700/60">
          <span className="w-3 h-3 rounded-md bg-rose-500 inline-block" /> Dolu gün
        </span>
        <span className="flex items-center gap-1.5 text-xs text-maroon-700/60">
          <span className="w-3 h-3 rounded-md bg-maroon-900 inline-block" /> Bugün
        </span>
        <span className="flex items-center gap-1.5 text-xs text-maroon-700/60">
          <span className="w-3 h-3 rounded-md bg-cream-200 inline-block" /> Müsait
        </span>
      </div>
    </div>
  );
}

// ─── Dolu Günler Listesi ──────────────────────────────────────────────────────

function BusyDatesList({ busyDates, onRemove }) {
  if (busyDates.length === 0) {
    return (
      <div className="text-center py-8 text-maroon-700/40 text-sm">
        Henüz dolu gün işaretlenmedi.<br />
        <span className="text-xs">Takvimde güne tıklayarak ekle.</span>
      </div>
    );
  }

  const groups = groupByMonth(busyDates);

  return (
    <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
      {Object.entries(groups).map(([key, dates]) => {
        const [y, m] = key.split('-').map(Number);
        return (
          <div key={key}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-maroon-700/40 mb-2">
              {TR_MONTHS[m - 1]} {y}
            </p>
            <div className="space-y-1.5">
              {dates.map(d => (
                <div
                  key={d}
                  className="flex items-center justify-between px-3 py-2 bg-rose-50 border border-rose-100 rounded-xl group"
                >
                  <span className="text-sm font-medium text-rose-800">{formatTR(d)}</span>
                  <button
                    onClick={() => onRemove(d)}
                    className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-rose-100 text-rose-500 transition-all"
                    aria-label="Kaldır"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Ana Sayfa ────────────────────────────────────────────────────────────────

export default function VendorAvailability() {
  const { user } = useAuth();
  const [status, setStatus]       = useState('AVAILABLE');
  const [busyDates, setBusyDates] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [notification, setNotification] = useState(null); // { type, msg }

  const businessId = user?.businessId;

  useEffect(() => {
    if (!businessId) return;
    availabilityService.get(businessId)
      .then(a => {
        setStatus(a.status || 'AVAILABLE');
        setBusyDates(a.busyDates || []);
      })
      .catch(err => setNotification({ type: 'error', msg: extractError(err) }))
      .finally(() => setLoading(false));
  }, [businessId]);

  const toggleDate = useCallback((str) => {
    setBusyDates(prev =>
      prev.includes(str)
        ? prev.filter(d => d !== str)
        : [...prev, str].sort()
    );
  }, []);

  const removeDate = useCallback((str) => {
    setBusyDates(prev => prev.filter(d => d !== str));
  }, []);

  const handleSave = async () => {
    setNotification(null);
    setSaving(true);
    try {
      await vendorService.updateAvailability({ status, busyDates });
      setNotification({ type: 'success', msg: 'Müsaitlik bilgileri kaydedildi.' });
      setTimeout(() => setNotification(null), 3500);
    } catch (err) {
      setNotification({ type: 'error', msg: extractError(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <VendorLayout title="Müsaitlik">
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout title="Müsaitlik" subtitle="Genel durumunu ve dolu günlerini yönet">
      <div className="max-w-5xl space-y-6">

        {/* Bildirim */}
        {notification && (
          <div className={`flex items-center gap-2 p-3.5 rounded-xl text-sm border ${
            notification.type === 'error'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}>
            {notification.type === 'error'
              ? <AlertCircle size={16} className="flex-shrink-0" />
              : <CheckCircle2 size={16} className="flex-shrink-0" />
            }
            {notification.msg}
          </div>
        )}

        {/* Genel Durum */}
        <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
          <h2 className="font-display text-xl text-maroon-900 mb-1">Genel Durum</h2>
          <p className="text-sm text-maroon-700/60 mb-5">
            Bu durum, profilinde rozet olarak görünür ve müşteriler tarafından görülür.
          </p>

          <div className="grid sm:grid-cols-3 gap-3">
            {Object.entries(AVAILABILITY_STATUS).map(([key, config]) => {
              const descriptions = {
                AVAILABLE: 'Yeni iş kabul ediyorum',
                BUSY: 'Yoğunum, sınırlı kapasite',
                FULL: 'Şu an dolu, kabul etmiyorum',
              };
              const isActive = status === key;
              return (
                <button
                  key={key}
                  onClick={() => setStatus(key)}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    isActive
                      ? 'border-terra-500 bg-terra-50 shadow-sm'
                      : 'border-cream-200 bg-white hover:border-cream-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${config.dot}`} />
                    <span className="font-semibold text-maroon-900 text-sm">{config.label}</span>
                    {isActive && (
                      <span className="ml-auto text-[10px] font-bold text-terra-600 uppercase tracking-wide">Aktif</span>
                    )}
                  </div>
                  <p className="text-xs text-maroon-700/55 leading-relaxed">
                    {descriptions[key]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Takvim + Liste — yan yana */}
        <div className="grid md:grid-cols-[1fr_320px] gap-4">

          {/* Takvim */}
          <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-display text-xl text-maroon-900 mb-0.5">Dolu Günler</h2>
                <p className="text-sm text-maroon-700/60">
                  Takvimde bir güne tıklayarak dolu/müsait olarak işaretle.
                </p>
              </div>
              {busyDates.length > 0 && (
                <span className="flex-shrink-0 ml-3 px-2.5 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded-lg">
                  {busyDates.length} gün
                </span>
              )}
            </div>
            <MiniCalendar busyDates={busyDates} onToggle={toggleDate} />
          </div>

          {/* Seçili günler listesi */}
          <div className="bg-cream-50 rounded-2xl shadow-soft p-6">
            <h3 className="font-display text-lg text-maroon-900 mb-4">
              Seçili Günler
            </h3>
            <BusyDatesList busyDates={busyDates} onRemove={removeDate} />
          </div>
        </div>

        {/* Kaydet */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary w-full py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving
            ? <><Loader2 size={18} className="animate-spin" /> Kaydediliyor…</>
            : <><Save size={18} /> Müsaitliği Kaydet</>
          }
        </button>
      </div>
    </VendorLayout>
  );
}