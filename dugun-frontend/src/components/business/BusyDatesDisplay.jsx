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

function formatDateTR(str) {
  const [y, m, d] = str.split('-').map(Number);
  return `${d} ${TR_MONTHS[m - 1]} ${y}`;
}

function buildInquiryLink(phone, businessName, dateStr) {
  if (!phone) return null;
  const clean = phone.replace(/\D/g, '');
  const number = clean.startsWith('0') ? `90${clean.slice(1)}` : clean;
  const date   = formatDateTR(dateStr);
  const msg    = `Merhaba! ${businessName ? businessName + ' için ' : ''}${date} tarihinde müsaitliğinizi öğrenmek istiyorum.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
}

// ─── Tooltip ──────────────────────────────────────────────
function Tooltip({ visible, text }) {
  if (!visible) return null;
  return (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 pointer-events-none whitespace-nowrap">
      <div className="bg-ink text-cream-50 text-[11px] font-medium px-2.5 py-1.5 rounded-lg shadow-card">
        {text}
      </div>
      <div className="w-2 h-2 bg-ink rotate-45 mx-auto -mt-1" />
    </div>
  );
}

// ─── Tek Ay Takvimi ───────────────────────────────────────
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
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-display text-base text-ink">
          {TR_MONTHS[month]} <span className="text-stone-500 font-sans text-sm font-medium">{year}</span>
        </span>
        {busySet.size > 0 && (
          <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-full tabular-nums">
            {busySet.size} dolu
          </span>
        )}
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-2">
        {TR_DAYS.map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-stone-400 uppercase tracking-widest-2 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div
        className="grid grid-cols-7"
        style={{ gridTemplateRows: `repeat(${rows}, 2.25rem)` }}
      >
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;

          const str       = toStr(year, month, day);
          const isBusy    = busySet.has(str);
          const isPast    = str < today;
          const isToday   = str === today;
          const isAvail   = !isBusy && !isPast;
          const waLink    = isAvail ? buildInquiryLink(phone, businessName, str) : null;
          const isHovered = hoveredDay === str;

          return (
            <div
              key={str}
              className="relative flex items-center justify-center"
              onMouseEnter={() => isAvail && setHoveredDay(str)}
              onMouseLeave={() => setHoveredDay(null)}
            >
              {isAvail && phone && <Tooltip visible={isHovered} text="Müsaitlik sor →" />}

              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${formatDateTR(str)} — Müsaitlik sor`}
                  className={`
                    w-8 h-8 rounded-xl flex items-center justify-center
                    text-[13px] font-medium transition-all duration-150 cursor-pointer tabular-nums
                    ${isToday
                      ? 'bg-ink text-cream-50 shadow-soft hover:bg-emerald-600'
                      : 'text-stone-700 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-1 hover:ring-emerald-200'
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
                    text-[13px] font-medium tabular-nums
                    ${isBusy
                      ? 'bg-rose-500 text-cream-50 shadow-soft'
                      : isToday
                        ? 'bg-ink text-cream-50 shadow-soft'
                        : isPast
                          ? 'text-stone-300'
                          : 'text-stone-700'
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

// ─── Main component ──────────────────────────────────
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

  // ─── Empty state ───
  if (!dates || dates.length === 0) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 bg-cream-100 border border-stone-200 rounded-full flex items-center justify-center">
            <CalendarX className="w-6 h-6 text-stone-400" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-medium text-stone-600">Dolu gün bilgisi paylaşılmamış.</p>
            <p className="text-xs text-stone-400 mt-1">Takvim güncellendiğinde burada görünecek.</p>
          </div>
        </div>
      </div>
    );
  }

  const groups       = groupByMonth(dates);
  const entries      = Object.entries(groups);
  const monthCount   = entries.length;
  const isScrollable = monthCount >= 3;
  const hasPhone     = !!phone;

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 md:px-6 py-4 bg-cream-50 border-b border-stone-200">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-ink">
            {monthCount > 1
              ? `${monthCount} ay`
              : TR_MONTHS[parseInt(entries[0][0].split('-')[1]) - 1]}
          </span>
          <span className="text-xs text-stone-300">·</span>
          <span className="text-xs text-stone-600">
            toplam <strong className="text-ink tabular-nums">{dates.length}</strong> gün kapalı
          </span>
        </div>

        {isScrollable && (
          <div className="flex items-center gap-1 bg-white rounded-lg p-0.5 border border-stone-200">
            <button
              onClick={() => scroll(-1)}
              disabled={!canLeft}
              className="w-7 h-7 rounded-md flex items-center justify-center text-stone-600 hover:bg-cream-100 hover:text-ink disabled:opacity-25 transition-colors"
              aria-label="Önceki ay"
            >
              <ChevronLeft size={15} />
            </button>
            <div className="w-px h-4 bg-stone-200" />
            <button
              onClick={() => scroll(1)}
              disabled={!canRight}
              className="w-7 h-7 rounded-md flex items-center justify-center text-stone-600 hover:bg-cream-100 hover:text-ink disabled:opacity-25 transition-colors"
              aria-label="Sonraki ay"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Calendar strip */}
      <div
        ref={scrollRef}
        className={`px-5 md:px-6 py-6 ${isScrollable ? 'flex gap-8 overflow-x-auto' : 'flex gap-8 justify-center overflow-hidden'}`}
        style={{ scrollbarWidth: 'thin' }}
      >
        {entries.map(([key, busySet], idx) => {
          const [y, m] = key.split('-').map(Number);
          return (
            <div key={key} className="flex gap-8">
              {idx > 0 && <div className="w-px bg-stone-200 flex-shrink-0 self-stretch" />}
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

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 md:px-6 py-3 bg-cream-50 border-t border-stone-200">
        <LegendDot color="bg-rose-500 shadow-sm" label="Dolu" />
        <LegendDot color="bg-ink" label="Bugün" />
        {hasPhone && (
          <LegendDot color="bg-emerald-100 ring-1 ring-emerald-200" label="Müsait — tıklayarak sor" />
        )}
      </div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
      <span className="text-xs text-stone-600">{label}</span>
    </div>
  );
}