// Backend'in CategoryType enum'una birebir uygun
export const CATEGORIES = [
  { type: 'ARTIST',       slug: 'sanatcilar',    label: 'Sanatçı',         labelPlural: 'Sanatçılar',       icon: 'Mic2',     description: 'Halay, davul, DJ ekipleri', accent: 'from-terra-500/95 to-maroon-800/90' },
  { type: 'SALON',        slug: 'salonlar',      label: 'Düğün Salonu',    labelPlural: 'Düğün Salonları',  icon: 'Building2', description: 'Düğün ve nişan salonları', accent: 'from-saffron-600/95 to-terra-700/90' },
  { type: 'HAIRDRESSER',  slug: 'kuaforler',     label: 'Kuaför',          labelPlural: 'Kuaförler',        icon: 'Scissors',  description: 'Gelin saçı, makyaj', accent: 'from-terra-400/95 to-saffron-700/90' },
  { type: 'PHOTOGRAPHER', slug: 'fotografcilar', label: 'Fotoğrafçı',      labelPlural: 'Fotoğrafçılar',    icon: 'Camera',    description: 'Düğün fotoğrafı + video', accent: 'from-maroon-800/95 to-terra-600/90' },
  { type: 'CHEF',         slug: 'ascilar',       label: 'Aşçı',            labelPlural: 'Aşçılar',          icon: 'UtensilsCrossed', description: 'Düğün yemeği', accent: 'from-sage-600/95 to-maroon-700/90' },
  { type: 'ORGANIZATION', slug: 'organizasyon',  label: 'Organizasyon',    labelPlural: 'Organizasyon',     icon: 'Sparkles',  description: 'Genel organizasyon', accent: 'from-saffron-500/95 to-terra-600/90' },
];

export const CITIES = ['Van', 'Hakkari', 'Şırnak'];

export const BUSINESS_STATUS = {
  ACTIVE: 'ACTIVE',
  PASSIVE: 'PASSIVE',
  FEATURED: 'FEATURED',
};

export const AVAILABILITY_STATUS = {
  AVAILABLE: { value: 'AVAILABLE', label: 'Müsait',  dot: 'bg-emerald-500', bg: 'bg-emerald-50',  text: 'text-emerald-800', ring: 'ring-emerald-200' },
  BUSY:      { value: 'BUSY',      label: 'Yoğun',   dot: 'bg-amber-500',   bg: 'bg-amber-50',    text: 'text-amber-800',   ring: 'ring-amber-200' },
  FULL:      { value: 'FULL',      label: 'Dolu',    dot: 'bg-rose-500',    bg: 'bg-rose-50',     text: 'text-rose-800',    ring: 'ring-rose-200' },
};

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  VENDOR: 'VENDOR',
};

export const MEDIA_TYPES = {
  PHOTO: 'PHOTO',
  VIDEO: 'VIDEO',
};

// Kategoriye göre URL slug'ı al
export const getCategorySlug = (type) => CATEGORIES.find(c => c.type === type)?.slug || '';
export const getCategoryByType = (type) => CATEGORIES.find(c => c.type === type);
export const getCategoryBySlug = (slug) => CATEGORIES.find(c => c.slug === slug);

// Tasarım dokümanından popüler aramalar
export const POPULAR_SEARCHES = [
  { city: 'Hakkari', category: 'ARTIST',       label: 'Hakkari Sanatçıları' },
  { city: 'Van',     category: 'SALON',        label: 'Van Salonları' },
  { city: 'Şırnak',  category: 'HAIRDRESSER',  label: 'Şırnak Kuaförleri' },
  { city: 'Van',     category: 'PHOTOGRAPHER', label: 'Van Fotoğrafçıları' },
  { city: 'Hakkari', category: 'ARTIST',       label: 'Hakkari Halay Ekipleri' },
  { city: 'Şırnak',  category: 'ORGANIZATION', label: 'Şırnak Organizasyon' },
];
