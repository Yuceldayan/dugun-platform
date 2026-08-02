export default function LoadingSpinner({ size = 'md', label = 'Yükleniyor...' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
      <div className={`${sizes[size]} relative`}>
        <div className="absolute inset-0 rounded-full border-2 border-cream-300"></div>
        <div className={`absolute inset-0 rounded-full border-2 border-transparent border-t-terra-500 animate-spin`}></div>
      </div>
      {label && <p className="text-sm text-maroon-700/70">{label}</p>}
    </div>
  );
}
