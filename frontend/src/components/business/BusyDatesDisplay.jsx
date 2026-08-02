import { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarX } from 'lucide-react';

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];
const TR_DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

function monthStartOffset(y, m) {
  const day = new Date(y, m, 1).getDay();
  return day === 0 ? 6 : day - 1;
}
function daysInMonth(y, m) {
  return new Date(y, m + 1, 0).getDate();
}
function todayStr() {
  return new Date().toISOString().split('T')[0];
}
function toStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function groupByMonth(dates) {
  const groups = {};
  [...dates].sort().forEach(d => {
    const key = d.slice(0, 7);
    if (!groups[key]) groups[key] = new Set();
    groups[key].add(d);
  });
  return groups;
}

/** "2026-05-15" → "15 Mayıs 2026" */
function formatDateTR(str) {
  const [y, m, d] = str.split('-').map(Number);
  return `${d} ${TR_MONTHS[m - 1]} ${y}`;
}

/** WhatsApp linki: müsaitlik sorusu */
function buildInquiryLink(phone, businessName, dateStr) {
  if (!phone) return null;
  const clean = phone.replace(/\D/g, '');
  const number = clean.startsWith('0') ? `90${clean.slice(1)}` : clean;
  const date   = formatDateTR(dateStr);
  const msg    = `Merhaba! ${businessName ? businessName + ' için ' : ''}${date} tarihinde müsaitliğinizi öğrenmek istiyorum.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
}

// ─── Tooltip ──────────────────────────────────────────────────────────────────

function Tooltip({ visible, text }) {
  if (!visible) return null;
  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 pointer-events-none whitespace-nowrap">
      <div className="bg-slate-800 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg shadow-lg">
        {text}
      </div>
      <div className="w-2 h-2 bg-slate-800 rotate-45 mx-auto -mt-1" />
    </div>
  );
}

// ─── Tek Ay Takvimi ───────────────────────────────────────────────────────────

function MonthCalendar({ year, month, busySet, phone, businessName }) {
  const today   = todayStr();
  const offset  = monthStartOffset(year, month);
  const total   = daysInMonth(year, month);
  const cells   = [
    ...Array(offset).fill(null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];
  const rows = Math.ceil(cells.length / 7);

  const [hoveredDay, setHoveredDay] = useState(null);

  return (
    <div className="flex-shrink-0 w-64">
      {/* Ay başlığı */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-slate-700">
          {TR_MONTHS[month]} {year}
        </span>
        {busySet.size > 0 && (
          <span className="text-[11px] font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
            {busySet.size} dolu
          </span>
        )}
      </div>

      {/* Gün başlıkları */}
      <div className="grid grid-cols-7 mb-2">
        {TR_DAYS.map(d => (
          <div key={d} className="text-center text-[10px] font-medium text-slate-400 uppercase tracking-wider py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Günler */}
      <div
        className="grid grid-cols-7"
        style={{ gridTemplateRows: `repeat(${rows}, 2.25rem)` }}
      >
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;

          const str        = toStr(year, month, day);
          const isBusy     = busySet.has(str);
          const isPast     = str < today;
          const isToday    = str === today;
          const isAvail    = !isBusy && !isPast; // tıklanabilir
          const waLink     = isAvail ? buildInquiryLink(phone, businessName, str) : null;
          const isHovered  = hoveredDay === str;

          return (
            <div
              key={str}
              className="relative flex items-center justify-center"
              onMouseEnter={() => isAvail && setHoveredDay(str)}
              onMouseLeave={() => setHoveredDay(null)}
            >
              {/* Tooltip */}
              {isAvail && (
                <Tooltip
                  visible={isHovered}
                  text="Müsaitlik sor →"
                />
              )}

              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${formatDateTR(str)} — Müsaitlik sor`}
                  className={`
                    w-8 h-8 rounded-xl flex items-center justify-center
                    text-[13px] font-medium transition-all duration-150 cursor-pointer
                    ${isToday
                      ? 'bg-slate-800 text-white shadow-sm hover:bg-emerald-600'
                      : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-1 hover:ring-emerald-200'
                    }
                  `}
                >
                  {day}
                </a>
              ) : (
                <div
                  title={isBusy ? `${formatDateTR(str)} — Dolu` : undefined}
                  className={`
                    w-8 h-8 rounded-xl flex items-center justify-center
                    text-[13px] font-medium
                    ${isBusy
                      ? 'bg-rose-500 text-white shadow-sm shadow-rose-200'
                      : isToday
                        ? 'bg-slate-800 text-white shadow-sm'
                        : isPast
                          ? 'text-slate-300'
                          : 'text-slate-500'
                    }
                  `}
                >
                  {day}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Ana Bileşen ──────────────────────────────────────────────────────────────

/**
 * BusinessDetailPage'deki "Dolu Günler" bölümü.
 *
 * Props:
 *   dates        — string[]  ["2026-05-08", ...]
 *   phone        — string    WhatsApp numarası (opsiyonel)
 *   businessName — string    İşletme adı (mesaj şablonu için, opsiyonel)
 */
export default function BusyDatesDisplay({ dates = [], phone, businessName }) {
  const scrollRef = useRef(null);
  const [canLeft,  setCanLeft]  = useState(false);
  const [canRight, setCanRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [dates]);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 296, behavior: 'smooth' });
  };

  if (!dates || dates.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
            <CalendarX className="w-6 h-6 text-slate-300" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">Dolu gün bilgisi paylaşılmamış.</p>
            <p className="text-xs text-slate-300 mt-1">Takvim güncellendiğinde burada görünecek.</p>
          </div>
        </div>
      </div>
    );
  }

  const groups     = groupByMonth(dates);
  const entries    = Object.entries(groups);
  const monthCount = entries.length;
  const isScrollable = monthCount >= 3;
  const hasPhone   = !!phone;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">

      {/* Üst bar */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-50/40 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">
            {monthCount > 1 ? `${monthCount} ay` : TR_MONTHS[parseInt(entries[0][0].split('-')[1]) - 1]}
          </span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs text-slate-500">
            toplam <strong className="text-slate-700">{dates.length}</strong> gün kapalı
          </span>
        </div>

        {isScrollable && (
          <div className="flex items-center gap-1 bg-white rounded-lg p-0.5 shadow-sm">
            <button
              onClick={() => scroll(-1)}
              disabled={!canLeft}
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-50 disabled:opacity-25 transition-colors"
              aria-label="Önceki ay"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="w-px h-4 bg-slate-100" />
            <button
              onClick={() => scroll(1)}
              disabled={!canRight}
              className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-50 disabled:opacity-25 transition-colors"
              aria-label="Sonraki ay"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Takvim şeridi */}
      <div
        ref={scrollRef}
        className={`
          px-6 py-6
          ${isScrollable
            ? 'flex gap-8 overflow-x-auto'
            : 'flex gap-8 justify-center overflow-hidden'
          }
        `}
        style={{ scrollbarWidth: 'thin', msOverflowStyle: 'auto' }}
      >
        {entries.map(([key, busySet], idx) => {
          const [y, m] = key.split('-').map(Number);
          return (
            <div key={key} className="flex gap-8">
              {idx > 0 && <div className="w-px bg-slate-100 flex-shrink-0 self-stretch" />}
              <MonthCalendar
                year={y}
                month={m - 1}
                busySet={busySet}
                phone={phone}
                businessName={businessName}
              />
            </div>
          );
        })}
      </div>

      {/* Lejant */}
      <div className="flex items-center gap-5 px-6 py-3 bg-slate-50/30 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-200" />
          <span className="text-xs text-slate-500">Dolu</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800" />
          <span className="text-xs text-slate-500">Bugün</span>
        </div>
        {hasPhone && (
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-100 ring-1 ring-emerald-200" />
            <span className="text-xs text-slate-500">Müsait — tıklayarak sor</span>
          </div>
        )}
      </div>
    </div>
  );
}