import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Save,
  Upload,
  Trash2,
  Image as ImageIcon,
  Star,
  X,
  Loader2,
} from 'lucide-react';

import { businessService } from '../../services/businessService';
import { mediaService } from '../../services/mediaService';
import { extractError } from '../../services/api';
import { useCities } from '../../store/CityContext';
import { CATEGORIES } from '../../utils/constants';
import { resolveMediaUrl } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// ─── Küçük yardımcılar ──────────────────────────────────────────────────────

/** URL'den dosya adını güvenli biçimde çıkarır. */
function extractFilename(url) {
  if (!url) return '';
  try {
    // Hem tam URL hem de path-only ("/uploads/abc.jpg") için çalışır
    const pathname = url.startsWith('http') ? new URL(url).pathname : url;
    return pathname.split('/').filter(Boolean).pop() ?? '';
  } catch {
    return url.split('/').filter(Boolean).pop() ?? '';
  }
}

// ─── Onay Modalı ────────────────────────────────────────────────────────────

function ConfirmModal({ message, onConfirm, onCancel }) {
  // Klavye erişilebilirliği: Escape ile kapat
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="bg-cream-50 rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-rose-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-maroon-900 leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="btn-ghost text-sm">İptal</button>
          <button onClick={onConfirm} className="btn-danger text-sm">Evet, Sil</button>
        </div>
      </div>
    </div>
  );
}

// ─── Bildirim bileşeni ───────────────────────────────────────────────────────

function Notification({ type, message, onDismiss }) {
  const isError = type === 'error';
  return (
    <div
      className={`flex items-start gap-2 p-3 rounded-xl text-sm border ${
        isError
          ? 'bg-rose-50 text-rose-800 border-rose-200'
          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
      }`}
    >
      {isError
        ? <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
        : <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" />
      }
      <span className="flex-1">{message}</span>
      <button onClick={onDismiss} className="opacity-50 hover:opacity-100 transition-opacity">
        <X size={14} />
      </button>
    </div>
  );
}

// ─── Bildirim state yönetimi ─────────────────────────────────────────────────

function useNotification() {
  const [notification, setNotification] = useState(null); // { type, message }
  const timerRef = useRef(null);

  const notify = useCallback((type, message) => {
    clearTimeout(timerRef.current);
    setNotification({ type, message });
    // Başarı mesajları 4 sn sonra otomatik kapanır; hatalar manuel kapatılır
    if (type === 'success') {
      timerRef.current = setTimeout(() => setNotification(null), 4000);
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setNotification(null);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { notification, notify, dismiss };
}

// ─── Ana bileşen ─────────────────────────────────────────────────────────────

export default function AdminBusinessForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { cities, cityNames } = useCities();

  // Form state
  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: '',
    whatsapp: '',
    email: '',
    minPrice: '',
    maxPrice: '',
    category: '',
    cityId: '',
    cityName: '',
    thumbnailUrl: '',
  });

  // Medya state
  const [media, setMedia] = useState([]);
  const [mediaType, setMediaType] = useState('PHOTO');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const fileInputRef = useRef(null);

  // UI state
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [thumbnailLoading, setThumbnailLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Onay modalı
  const [confirmModal, setConfirmModal] = useState(null); // { message, onConfirm }

  const { notification, notify, dismiss } = useNotification();

  // Yüklenme — race condition'a karşı AbortController
  useEffect(() => {
    if (!isEdit) return;
    const ac = new AbortController();

    Promise.all([
      loadBusiness(ac.signal),
      loadMedia(ac.signal),
    ]).finally(() => {
      if (!ac.signal.aborted) setLoading(false);
    });

    return () => ac.abort();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadBusiness(signal) {
    try {
      const b = await businessService.getById(id, { signal });
      setForm({
        name: b.name ?? '',
        description: b.description ?? '',
        phone: b.phone ?? '',
        whatsapp: b.whatsapp ?? '',
        email: b.email ?? '',
        minPrice: b.minPrice ?? '',
        maxPrice: b.maxPrice ?? '',
        category: b.category ?? '',
        cityId: '',
        cityName: b.cityName ?? '',
        thumbnailUrl: b.thumbnailUrl ?? '',
      });
    } catch (err) {
      if (err?.name !== 'AbortError') notify('error', extractError(err));
    }
  }

  async function loadMedia(signal) {
    try {
      const items = await mediaService.getByBusinessId(id, { signal });
      setMedia(items ?? []);
    } catch (err) {
      if (err?.name !== 'AbortError') notify('error', extractError(err));
    }
  }

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const districts = form.cityName
    ? cities.filter(c => c.name === form.cityName)
    : [];

  // ── Form submit ────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    dismiss();
    setSubmitting(true);

    const payload = {
      name: form.name,
      description: form.description,
      phone: form.phone || null,
      whatsapp: form.whatsapp || null,
      email: form.email || null,
      minPrice: form.minPrice ? Number(form.minPrice) : null,
      maxPrice: form.maxPrice ? Number(form.maxPrice) : null,
      category: form.category,
      thumbnailUrl: form.thumbnailUrl || null,
      ...(form.cityId ? { cityId: Number(form.cityId) } : {}),
    };

    try {
      if (isEdit) {
        await businessService.update(id, payload);
        notify('success', 'İşletme güncellendi.');
      } else {
        const created = await businessService.create(payload);
        notify('success', 'İşletme oluşturuldu, yönlendiriliyorsunuz…');
        setTimeout(
          () => navigate(`/admin/isletme/${created.id}/duzenle`, { replace: true }),
          700,
        );
      }
    } catch (err) {
      notify('error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ── Medya yükleme ──────────────────────────────────────────────────────────

  const handleMediaUpload = async (e) => {
    e.preventDefault();
    if (!mediaFile) { notify('error', 'Önce bir dosya seç.'); return; }

    dismiss();
    setUploading(true);
    setUploadProgress(0);

    try {
      await mediaService.upload(
        { businessId: id, type: mediaType, title: mediaTitle || null, file: mediaFile },
        setUploadProgress,
      );
      notify('success', 'Medya başarıyla yüklendi.');
      setMediaFile(null);
      setMediaTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadMedia();
    } catch (err) {
      notify('error', extractError(err));
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // ── Medya silme ────────────────────────────────────────────────────────────

  const requestDeleteMedia = (mediaItem) => {
    setConfirmModal({
      message: `"${mediaItem.title || (mediaItem.type === 'PHOTO' ? 'Fotoğraf' : 'Video')}" adlı medyayı silmek istediğine emin misin? Bu işlem geri alınamaz.`,
      onConfirm: () => confirmDeleteMedia(mediaItem),
    });
  };

  const confirmDeleteMedia = async (mediaItem) => {
    setConfirmModal(null);
    setDeletingId(mediaItem.id);
    try {
      await mediaService.delete(mediaItem.id);

      // Silinen medya thumbnail'sa form'u temizle
      const deletedFilename = extractFilename(mediaItem.url);
      if (deletedFilename && extractFilename(form.thumbnailUrl) === deletedFilename) {
        update('thumbnailUrl', '');
      }

      await loadMedia();
      notify('success', 'Medya silindi.');
    } catch (err) {
      notify('error', extractError(err));
    } finally {
      setDeletingId(null);
    }
  };

  // ── Kapak görseli ──────────────────────────────────────────────────────────

  const handleSetThumbnail = async (mediaUrl) => {
    const filename = extractFilename(mediaUrl);
    if (!filename) return;

    setThumbnailLoading(true);
    try {
      // Sadece thumbnailUrl alanını güncelle
      await businessService.update(id, { thumbnailUrl: filename });
      update('thumbnailUrl', filename);
      notify('success', 'Kapak görseli güncellendi.');
    } catch (err) {
      notify('error', extractError(err));
    } finally {
      setThumbnailLoading(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <AdminLayout
        title={isEdit ? 'İşletmeyi Düzenle' : 'Yeni İşletme'}
        subtitle={isEdit ? `ID: ${id}` : 'Yeni bir işletme profili oluştur'}
      >
        <div className="py-20 flex justify-center"><LoadingSpinner /></div>
      </AdminLayout>
    );
  }

  return (
    <>
      {confirmModal && (
        <ConfirmModal
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={() => setConfirmModal(null)}
        />
      )}

      <AdminLayout
        title={isEdit ? 'İşletmeyi Düzenle' : 'Yeni İşletme'}
        subtitle={isEdit ? `ID: ${id}` : 'Yeni bir işletme profili oluştur'}
        action={
          <Link to="/admin/isletmeler" className="btn-ghost">
            <ArrowLeft size={16} /> Listeye Dön
          </Link>
        }
      >
        <div className="space-y-8 max-w-4xl">

          {/* ── İşletme Formu ── */}
          <form
            onSubmit={handleSubmit}
            className="bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 space-y-5"
          >
            {notification && (
              <Notification
                type={notification.type}
                message={notification.message}
                onDismiss={dismiss}
              />
            )}

            <Field label="İşletme Adı" required>
              <input
                type="text"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="input-field"
              />
            </Field>

            <Field label="Açıklama" required hint="Min 20, max 2000 karakter">
              <textarea
                required
                minLength={20}
                maxLength={2000}
                rows={4}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="input-field resize-none"
              />
            </Field>

            <Field label="Kategori" required>
              <select
                required
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
                className="input-field"
              >
                <option value="">Seç</option>
                {CATEGORIES.map(c => (
                  <option key={c.type} value={c.type}>{c.label}</option>
                ))}
              </select>
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Şehir">
                <select
                  value={form.cityName}
                  onChange={(e) => {
                    update('cityName', e.target.value);
                    update('cityId', '');
                  }}
                  className="input-field"
                >
                  <option value="">Seç</option>
                  {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              {form.cityName && (
                <Field label="İlçe">
                  <select
                    value={form.cityId}
                    onChange={(e) => update('cityId', e.target.value)}
                    className="input-field"
                  >
                    <option value="">Değişiklik yok</option>
                    {districts.map(d => (
                      <option key={d.id} value={d.id}>{d.district}</option>
                    ))}
                  </select>
                </Field>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Telefon">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="WhatsApp">
                <input
                  type="tel"
                  value={form.whatsapp}
                  onChange={(e) => update('whatsapp', e.target.value)}
                  className="input-field"
                />
              </Field>
            </div>

            <Field label="E-posta" hint="Opsiyonel">
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="input-field"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Min Fiyat (₺)">
                <input
                  type="number"
                  min="0"
                  value={form.minPrice}
                  onChange={(e) => update('minPrice', e.target.value)}
                  className="input-field"
                />
              </Field>
              <Field label="Max Fiyat (₺)">
                <input
                  type="number"
                  min="0"
                  value={form.maxPrice}
                  onChange={(e) => update('maxPrice', e.target.value)}
                  className="input-field"
                />
              </Field>
            </div>

            <Field
              label="Kapak Görseli"
              hint="Aşağıdaki medya bölümünden Kapak Yap butonuyla otomatik seçilir"
            >
              <input
                type="text"
                value={form.thumbnailUrl}
                readOnly
                className="input-field bg-cream-100 cursor-default"
              />
            </Field>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-cream-300">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting
                  ? <><Loader2 size={16} className="animate-spin" /> Kaydediliyor…</>
                  : <><Save size={18} /> {isEdit ? 'Değişiklikleri Kaydet' : 'İşletmeyi Oluştur'}</>
                }
              </button>
              <Link to="/admin/isletmeler" className="btn-secondary flex-1">İptal</Link>
            </div>
          </form>

          {/* ── Medya Bölümü (sadece düzenleme modunda) ── */}
          {isEdit && (
            <section className="bg-cream-50 rounded-2xl shadow-soft p-6 md:p-8 space-y-6">
              <div>
                <h2 className="h-display text-2xl text-maroon-900">Fotoğraf / Video Yükle</h2>
                <p className="text-sm text-maroon-700/60">
                  Bu işletmenin galeri medyalarını buradan yönet.
                </p>
              </div>

              {/* Upload formu */}
              <form onSubmit={handleMediaUpload} className="grid md:grid-cols-4 gap-3 items-end">
                <Field label="Tür">
                  <select
                    value={mediaType}
                    onChange={(e) => {
                      setMediaType(e.target.value);
                      setMediaFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="input-field"
                  >
                    <option value="PHOTO">Fotoğraf</option>
                    <option value="VIDEO">Video</option>
                  </select>
                </Field>

                <Field label="Başlık">
                  <input
                    type="text"
                    maxLength={200}
                    value={mediaTitle}
                    onChange={(e) => setMediaTitle(e.target.value)}
                    className="input-field"
                    placeholder="Opsiyonel"
                  />
                </Field>

                <Field label="Dosya">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={
                      mediaType === 'PHOTO'
                        ? 'image/jpeg,image/png,image/jpg'
                        : 'video/mp4,video/quicktime'
                    }
                    onChange={(e) => setMediaFile(e.target.files?.[0] ?? null)}
                    className="input-field"
                  />
                </Field>

                <div className="space-y-1">
                  <button
                    type="submit"
                    disabled={uploading || !mediaFile}
                    className="btn-primary w-full h-[52px] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {uploading
                      ? <><Loader2 size={16} className="animate-spin" /> %{uploadProgress}</>
                      : <><Upload size={16} /> Yükle</>
                    }
                  </button>
                  {/* Progress bar */}
                  {uploading && (
                    <div className="h-1.5 w-full bg-cream-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-maroon-600 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>
              </form>

              {/* Medya grid */}
              {media.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {media.map(m => {
                    const resolvedUrl = resolveMediaUrl(m.url);
                    const isCurrentThumbnail =
                      !!form.thumbnailUrl &&
                      extractFilename(form.thumbnailUrl) === extractFilename(m.url);
                    const isDeleting = deletingId === m.id;

                    return (
                      <div
                        key={m.id}
                        className={`relative rounded-xl overflow-hidden bg-cream-100 border transition-opacity ${
                          isCurrentThumbnail
                            ? 'border-maroon-500 ring-2 ring-maroon-300'
                            : 'border-cream-300'
                        } ${isDeleting ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        {/* Kapak rozeti */}
                        {isCurrentThumbnail && (
                          <span className="absolute top-1.5 left-1.5 z-10 bg-maroon-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md leading-none">
                            Kapak
                          </span>
                        )}

                        {/* Yükleniyor overlay */}
                        {isDeleting && (
                          <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/60">
                            <Loader2 size={20} className="animate-spin text-maroon-600" />
                          </div>
                        )}

                        {m.type === 'PHOTO' ? (
                          <img
                            src={resolvedUrl}
                            alt={m.title || 'Fotoğraf'}
                            className="w-full h-36 object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <video
                            src={resolvedUrl}
                            controls
                            className="w-full h-36 bg-black object-cover"
                            preload="metadata"
                          />
                        )}

                        <div className="p-2 space-y-2">
                          <p className="text-xs text-maroon-800 truncate" title={m.title}>
                            {m.title || (m.type === 'PHOTO' ? 'Fotoğraf' : 'Video')}
                          </p>

                          <div className="flex gap-2">
                            {m.type === 'PHOTO' && !isCurrentThumbnail && (
                              <button
                                type="button"
                                disabled={thumbnailLoading}
                                onClick={() => handleSetThumbnail(m.url)}
                                className="btn-secondary text-xs flex-1 disabled:opacity-60"
                              >
                                {thumbnailLoading
                                  ? <Loader2 size={12} className="animate-spin" />
                                  : <Star size={13} />
                                }
                                Kapak Yap
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => requestDeleteMedia(m)}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors ml-auto"
                              title="Medyayı sil"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10 text-maroon-700/60 border border-dashed border-cream-300 rounded-xl">
                  <ImageIcon size={28} className="mx-auto mb-2" />
                  Henüz medya yüklenmemiş.
                </div>
              )}
            </section>
          )}
        </div>
      </AdminLayout>
    </>
  );
}

// ─── Field ───────────────────────────────────────────────────────────────────

function Field({ label, hint, required, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-maroon-900 mb-1.5">
        {label}
        {required && <span className="text-terra-500 ml-0.5">*</span>}
        {hint && (
          <span className="ml-2 text-xs font-normal text-maroon-700/50">{hint}</span>
        )}
      </label>
      {children}
    </div>
  );
}