export default function LoadingSpinner({ size = 'md', label = 'Yükleniyor...' }) {
  const sizes = {
    sm: 'h-5 w-5 border-[1.5px]',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
  };

  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <div className="relative">
        <div className={`${sizes[size]} rounded-full border-stone-200`} />
        <div
          className={`${sizes[size]} absolute inset-0 rounded-full border-transparent border-t-rose-500 border-r-rose-500/40 animate-spin`}
        />
      </div>
      {label && (
        <p className="text-sm text-stone-500">{label}</p>
      )}
    </div>
  );
}