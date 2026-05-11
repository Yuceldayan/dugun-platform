import { formatPrice } from '../../utils/formatters';

export default function PriceTable({ priceInfo }) {

  // Hiç fiyat datası yok
  if (!priceInfo) {
    return (
      <div className="bg-cream-100 border border-stone-200 rounded-2xl p-6 text-center">
        <p className="text-sm text-stone-600">
          Fiyat bilgisi için iletişime geçin.
        </p>
      </div>
    );
  }

  const rows = [
    { label: 'Düğün',    min: priceInfo.weddingMinPrice,       max: priceInfo.weddingMaxPrice },
    { label: 'Nişan',    min: priceInfo.engagementMinPrice,    max: priceInfo.engagementMaxPrice },
    { label: 'Eğlence',  min: priceInfo.entertainmentMinPrice, max: priceInfo.entertainmentMaxPrice },
  ].filter(r => r.min || r.max);

  // Sadece notlar var
  if (!rows.length) {
    return (
      <div className="bg-cream-100 border border-stone-200 rounded-2xl p-6">
        {priceInfo.notes ? (
          <p className="text-sm text-stone-700 italic leading-relaxed">
            &ldquo;{priceInfo.notes}&rdquo;
          </p>
        ) : (
          <p className="text-sm text-stone-600">Fiyat bilgisi için iletişime geçin.</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
      <table className="w-full">
        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.label} className={idx > 0 ? 'border-t border-stone-200' : ''}>
              <td className="px-5 py-4 text-sm font-semibold text-ink">
                {r.label}
              </td>
              <td className="px-5 py-4 text-right">
                <span className="font-display text-base text-rose-700 tabular-nums">
                  {r.min && r.max && r.min !== r.max
                    ? `${formatPrice(r.min)} – ${formatPrice(r.max)}`
                    : formatPrice(r.min || r.max)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {priceInfo.notes && (
        <div className="px-5 py-3.5 bg-cream-100 border-t border-stone-200">
          <p className="text-xs text-stone-700 leading-relaxed">
            <span className="font-semibold text-ink">Not:</span>{' '}
            <span className="italic">{priceInfo.notes}</span>
          </p>
        </div>
      )}
    </div>
  );
}