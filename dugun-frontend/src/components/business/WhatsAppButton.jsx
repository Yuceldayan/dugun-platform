import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../../utils/whatsappHelper';
import { analyticsService } from '../../services/analyticsService';

/**
 * WhatsApp butonu — brand green korundu (#25D366).
 *
 * Props:
 *   phoneNumber  — WhatsApp numarası
 *   businessName — Mesaj şablonu için işletme adı
 *   businessId   — Analytics için (opsiyonel, yoksa tracking yok)
 *   fullWidth    — boolean
 *   size         — 'sm' | 'md' | 'lg'
 */
export default function WhatsAppButton({
  phoneNumber,
  businessName,
  businessId,
  fullWidth = false,
  size = 'md',
}) {
  if (!phoneNumber) return null;

  const link = buildWhatsAppLink(phoneNumber, businessName);
  if (!link) return null;

  const sizeClasses = {
    sm: 'px-3 py-2 text-xs gap-1.5 min-h-[36px]',
    md: 'px-4 py-2.5 text-sm gap-2 min-h-[44px]',
    lg: 'px-5 py-3 text-base gap-2.5 min-h-[48px]',
  }[size] ?? 'px-4 py-2.5 text-sm gap-2 min-h-[44px]';

  const iconSize = { sm: 14, md: 16, lg: 20 }[size] ?? 16;

  const handleClick = () => {
    if (businessId) {
      analyticsService.trackWhatsappClick(businessId);
    }
  };

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`
        inline-flex items-center justify-center font-semibold rounded-xl tracking-tight
        bg-[#25D366] hover:bg-[#1EBE5C] active:scale-[0.98] text-white
        shadow-soft hover:shadow-card
        transition-all duration-200
        ${sizeClasses}
        ${fullWidth ? 'w-full' : ''}
      `}
    >
      <MessageCircle size={iconSize} strokeWidth={2.25} />
      WhatsApp&apos;tan Yaz
    </a>
  );
}