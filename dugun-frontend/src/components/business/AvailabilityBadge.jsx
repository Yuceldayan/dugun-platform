import { AVAILABILITY_STATUS } from '../../utils/constants';

/**
 * Müsaitlik rozet — durum etiketi (AVAILABLE / BUSY / OUT_OF_OFFICE vs).
 * Renkler AVAILABILITY_STATUS sabitinden geliyor (utils/constants).
 */
export default function AvailabilityBadge({ status, size = 'md', showLabel = true }) {
  const config = AVAILABILITY_STATUS[status] || AVAILABILITY_STATUS.AVAILABLE;

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px] gap-1.5',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full ring-1 tracking-tight whitespace-nowrap
                  ${config.bg} ${config.text} ${config.ring} ${sizes[size]}`}
    >
      <span className="relative flex">
        <span className={`absolute inline-flex h-full w-full rounded-full ${config.dot} opacity-50 animate-ping`} />
        <span className={`relative inline-flex rounded-full ${config.dot} ${dotSizes[size]}`} />
      </span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}