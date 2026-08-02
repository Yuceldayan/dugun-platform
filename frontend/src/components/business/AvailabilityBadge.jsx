import { AVAILABILITY_STATUS } from '../../utils/constants';

export default function AvailabilityBadge({ status, size = 'md', showLabel = true }) {
  const config = AVAILABILITY_STATUS[status] || AVAILABILITY_STATUS.AVAILABLE;

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-full ring-1 ${config.bg} ${config.text} ${config.ring} ${sizes[size]}`}>
      <span className="relative flex">
        <span className={`absolute inline-flex h-full w-full rounded-full ${config.dot} opacity-60 animate-ping`} />
        <span className={`relative inline-flex rounded-full ${config.dot} ${dotSizes[size]}`} />
      </span>
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
