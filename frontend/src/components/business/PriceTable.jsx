import { formatPrice } from '../../utils/formatters';

export default function PriceTable({ priceInfo }) {
  if (!priceInfo) {
    return (
      <div className="bg-cream-100 rounded-2xl p-6 text-center">
        <p className="text-sm text-maroon-700/60">
          Fiyat bilgisi için iletişime geçin
        </p>
      </div>
    );
  }

  const rows = [
    { label: 'Düğün',     min: priceInfo.weddingMinPrice,        max: priceInfo.weddingMaxPrice },
    { label: 'Nişan',     min: priceInfo.engagementMinPrice,     max: priceInfo.engagementMaxPrice },
    { label: 'Eğlence',   min: priceInfo.entertainmentMinPrice,  max: priceInfo.entertainmentMaxPrice },
  ].filter(r => r.min || r.max);

  if (!rows.length) {
    return (
      <div className="bg-cream-100 rounded-2xl p-6">
        {priceInfo.notes && (
          <p className="text-sm text-maroon-700/70 italic">&ldquo;{priceInfo.notes}&rdquo;</p>
        )}
        {!priceInfo.notes && (
          <p className="text-sm text-maroon-700/60">Fiyat bilgisi için iletişime geçin</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-cream-50 rounded-2xl shadow-soft overflow-hidden">
      <table className="w-full">
        <tbody>
          {rows.map((r, idx) => (
            <tr key={r.label} className={idx > 0 ? 'border-t border-cream-200' : ''}>
              <td className="px-5 py-4 text-sm font-medium text-maroon-800">
                {r.label}
              </td>
              <td className="px-5 py-4 text-right">
                <span className="font-display text-base text-terra-700 font-medium">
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
        <div className="px-5 py-4 bg-cream-100 border-t border-cream-200">
          <p className="text-xs text-maroon-700/70 italic">
            <span className="font-semibold not-italic">Not:</span> {priceInfo.notes}
          </p>
        </div>
      )}
    </div>
  );
}
