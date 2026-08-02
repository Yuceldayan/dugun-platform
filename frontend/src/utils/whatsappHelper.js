/**
 * WhatsApp link oluşturucu
 * Numara format: 905XXXXXXXXX (Türkiye için)
 */
export const buildWhatsAppLink = (rawNumber, businessName = '') => {
  if (!rawNumber) return null;

  // Sadece rakamları al
  let num = String(rawNumber).replace(/\D/g, '');

  // 0 ile başlıyorsa Türkiye prefix'i ekle
  if (num.startsWith('0')) {
    num = '90' + num.slice(1);
  }
  // 5 ile başlıyorsa (5xx...) baştan 90 ekle
  else if (num.startsWith('5') && num.length === 10) {
    num = '90' + num;
  }
  // Eğer zaten 90 ile başlıyorsa olduğu gibi bırak

  if (num.length < 10) return null;

  const message = businessName
    ? `Merhaba, ${businessName} hakkında bilgi almak istiyorum.`
    : 'Merhaba, hizmetiniz hakkında bilgi almak istiyorum.';

  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
};

/**
 * Telefon araması linki
 */
export const buildTelLink = (rawNumber) => {
  if (!rawNumber) return null;
  let num = String(rawNumber).replace(/\D/g, '');
  if (num.startsWith('0')) num = '90' + num.slice(1);
  else if (num.startsWith('5') && num.length === 10) num = '90' + num;
  if (num.length < 10) return null;
  return `tel:+${num}`;
};

/**
 * Numarayı görsel olarak okunaklı yap
 * 905001112233 -> +90 500 111 22 33
 */
export const formatPhoneDisplay = (rawNumber) => {
  if (!rawNumber) return '';
  let num = String(rawNumber).replace(/\D/g, '');
  if (num.startsWith('0')) num = '90' + num.slice(1);
  else if (num.startsWith('5') && num.length === 10) num = '90' + num;

  if (num.length === 12 && num.startsWith('90')) {
    return `+90 ${num.slice(2, 5)} ${num.slice(5, 8)} ${num.slice(8, 10)} ${num.slice(10)}`;
  }
  return rawNumber;
};
