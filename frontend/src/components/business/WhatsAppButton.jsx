import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../../utils/whatsappHelper';
import { analyticsService } from '../../services/analyticsService';

/**
 * WhatsApp butonu.
 *
 * Değişiklik: `businessId` prop'u eklendi.
 * Tıklanınca WHATSAPP_CLICK eventi fire-and-forget olarak gönderilir.
 * businessId yoksa tracking yapılmaz (geriye dönük uyumluluk korunur).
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
    sm: 'px-3 py-2 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-5 py-3 text-base gap-2.5',
  }[size] ?? 'px-4 py-2.5 text-sm gap-2';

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
        inline-flex items-center justify-center font-semibold rounded-xl
        bg-[#25D366] hover:bg-[#1ebe5d] text-white
        transition-colors min-h-[44px]
        ${sizeClasses}
        ${fullWidth ? 'w-full' : ''}
      `}
    >
      <MessageCircle size={iconSize} />
      WhatsApp&apos;tan Yaz
    </a>
  );
}