import { useEffect, useState, useRef, useCallback } from 'react';
import { Upload, Trash2, AlertCircle, CheckCircle2, Image as ImageIcon, Video, Loader2, Star, ExternalLink, Camera, Film, X, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { vendorService } from '../../services/vendorService';
import { mediaService } from '../../services/mediaService';
import { businessService } from '../../services/businessService';
import VendorLayout from '../../components/vendor/VendorLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { resolveMediaUrl } from '../../utils/formatters';
import { extractError } from '../../services/api';
import { useAuth } from '../../store/AuthContext';

export default function VendorMedia() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeType, setActiveType] = useState('PHOTO');
  const [dragOver, setDragOver] = useState(false);
  const [previewMedia, setPreviewMedia] = useState(null); // {url, type, title}
  const fileInputRef = useRef(null);
  const titleRef = useRef(null);

  const businessId = user?.businessId;

  const load = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    try {
      const p = await vendorService.getMe();
      setProfile(p);
      // Backend'in field isimlerini hem İngilizce hem Türkçe handle et
      const items = p.media || p.medya || [];
      setMedia(items);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => { load(); }, [load]);

  const performUpload = async (file) => {
    if (!file) return;
    setError('');
    setSuccess('');
    setUploading(true);
    setProgress(0);

    try {
      await mediaService.upload({
        businessId,
        type: activeType,
        title: titleRef.current?.value || null,
        file,
      }, (p) => setProgress(p));

      setSuccess(`${activeType === 'PHOTO' ? 'Fotoğraf' : 'Video'} yüklendi! 🎉`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (titleRef.current) titleRef.current.value = '';
      await load();
      setTimeout(() => setSuccess(''), 3500);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleUploadFromInput = (e) => {
    e.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError('Önce bir dosya seç.');
      return;
    }
    performUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    // Tip kontrolü
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (activeType === 'PHOTO' && !isImage) {
      setError('Foto sekmesindesin ama sürüklediğin dosya bir görsel değil.');
      return;
    }
    if (activeType === 'VIDEO' && !isVideo) {
      setError('Video sekmesindesin ama sürüklediğin dosya bir video değil.');
      return;
    }
    performUpload(file);
  };

  const handleDelete = async (mediaId) => {
    if (!confirm('Bu medyayı silmek istediğine emin misin?')) return;
    try {
      await mediaService.delete(mediaId);
      await load();
    } catch (err) {
      alert(extractError(err));
    }
  };

  const handleSetThumbnail = async (mediaUrl) => {
    try {
      await businessService.update(businessId, { thumbnailUrl: mediaUrl });
      setSuccess('Kapak görseli güncellendi! Bu görsel ana sayfada gözükür.');
      setTimeout(() => setSuccess(''), 3500);
      await load();
    } catch (err) {
      setError(extractError(err));
    }
  };

  if (loading) {
    return <VendorLayout title="Foto & Video"><div className="py-20 flex justify-center"><LoadingSpinner /></div></VendorLayout>;
  }

  const photos = media.filter(m => (m.type || m.tip) === 'PHOTO');
  const videos = media.filter(m => (m.type || m.tip) === 'VIDEO');

  return (
    <VendorLayout
      title="Foto & Video Galeri"
      subtitle="Müşterilerin gördüğü ilk şey bu — kaliteli içerikler ekle"
      action={profile && (
        <Link
          to={`/isletme/${profile.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
        >
          <Eye size={16} /> Profili Görüntüle
        </Link>
      )}
    >
      {/* Stats Banner */}
      <div className="mb-6 p-5 bg-gradient-to-r from-terra-50 to-saffron-50 border border-terra-100 rounded-2xl flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-terra-500 text-cream-50 flex items-center justify-center flex-shrink-0">
          <Camera size={22} />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-maroon-900">
              <span className="font-display text-2xl font-medium text-terra-600">{photos.length}</span>
              <span className="ml-1.5 text-sm text-maroon-700/70">fotoğraf</span>
            </p>
            <p className="text-maroon-900">
              <span className="font-display text-2xl font-medium text-terra-600">{videos.length}</span>
              <span className="ml-1.5 text-sm text-maroon-700/70">video</span>
            </p>
          </div>
          <p className="text-sm text-maroon-700/70 mt-1">
            {photos.length === 0 && videos.length === 0
              ? '👋 Galerini boş bırakma — en az 3-5 kaliteli görsel ekle'
              : photos.length < 3
                ? '💡 Daha çok fotoğraf eklemen profil görünürlüğünü artırır'
                : '✨ Galerin güzel görünüyor!'}
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 flex items-start gap-2 p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-sm animate-fade-in">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError('')} className="text-rose-400 hover:text-rose-600">
            <X size={16} />
          </button>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-start gap-2 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-sm animate-fade-in">
          <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Upload Card */}
      <div className="bg-cream-50 rounded-2xl shadow-soft mb-8 overflow-hidden">
        {/* Type Tabs */}
        <div className="flex border-b border-cream-200">
          <button
            type="button"
            onClick={() => setActiveType('PHOTO')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors ${
              activeType === 'PHOTO'
                ? 'text-terra-600 border-b-2 border-terra-500 -mb-px bg-cream-100/50'
                : 'text-maroon-700/60 hover:text-maroon-900'
            }`}
          >
            <ImageIcon size={18} /> Fotoğraf Yükle
          </button>
          <button
            type="button"
            onClick={() => setActiveType('VIDEO')}
            className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-colors ${
              activeType === 'VIDEO'
                ? 'text-terra-600 border-b-2 border-terra-500 -mb-px bg-cream-100/50'
                : 'text-maroon-700/60 hover:text-maroon-900'
            }`}
          >
            <Film size={18} /> Video Yükle
          </button>
        </div>

        <form onSubmit={handleUploadFromInput} className="p-6 space-y-4">
          {/* Drag & Drop area */}
          <label
            htmlFor="media-file-input"
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`relative block border-2 border-dashed rounded-2xl p-8 md:p-12 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-terra-500 bg-terra-50'
                : 'border-cream-300 hover:border-terra-400 hover:bg-cream-50'
            } ${uploading ? 'pointer-events-none opacity-60' : ''}`}
          >
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-cream-100 text-terra-500 flex items-center justify-center">
              {activeType === 'PHOTO' ? <ImageIcon size={28} /> : <Film size={28} />}
            </div>
            <p className="text-base font-semibold text-maroon-900 mb-1">
              Dosyayı sürükle bırak <span className="text-maroon-700/60 font-normal">veya</span> tıklayıp seç
            </p>
            <p className="text-xs text-maroon-700/60">
              {activeType === 'PHOTO'
                ? '.jpg, .jpeg, .png · Maksimum 100MB'
                : '.mp4, .mov · Maksimum 100MB · Önerilen: 720p+'}
            </p>

            <input
              id="media-file-input"
              ref={fileInputRef}
              type="file"
              accept={activeType === 'PHOTO' ? 'image/jpeg,image/png,image/jpg' : 'video/mp4,video/quicktime'}
              required
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  // Auto upload on file select for better UX
                  performUpload(e.target.files[0]);
                }
              }}
            />
          </label>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-maroon-700 mb-1.5 uppercase tracking-wider">
              Başlık <span className="font-normal normal-case text-maroon-700/50">(opsiyonel)</span>
            </label>
            <input
              ref={titleRef}
              type="text"
              maxLength={200}
              placeholder="Ör: 2024 Yaz Düğünü, Sahne Performansı..."
              className="input-field text-sm"
            />
          </div>

          {/* Progress */}
          {uploading && (
            <div className="space-y-2 p-3 bg-terra-50 rounded-xl">
              <div className="flex items-center gap-2 text-sm text-maroon-800">
                <Loader2 className="animate-spin text-terra-600" size={16} />
                <span>Yükleniyor... <strong>%{progress}</strong></span>
              </div>
              <div className="h-2 bg-cream-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-terra-400 to-terra-600 transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Photos Section */}
      <Section title="Fotoğraflar" count={photos.length} icon={<ImageIcon size={18} />}>
        {photos.length === 0 ? (
          <Empty>
            <ImageIcon size={32} strokeWidth={1.5} className="mx-auto text-cream-400 mb-3" />
            <p className="font-semibold text-maroon-900">Henüz fotoğraf eklenmemiş</p>
            <p className="text-sm text-maroon-700/60 mt-1">İşletmenin görünürlüğü için en az 3-5 fotoğraf yükle</p>
          </Empty>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {photos.map(m => (
              <PhotoTile
                key={m.id}
                media={m}
                onDelete={() => handleDelete(m.id)}
                onSetThumbnail={() => handleSetThumbnail(m.url || m.dosyaUrl)}
                onPreview={() => setPreviewMedia(m)}
                isThumbnail={profile?.thumbnailUrl === (m.url || m.dosyaUrl)}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Videos Section */}
      <Section title="Videolar" count={videos.length} icon={<Film size={18} />}>
        {videos.length === 0 ? (
          <Empty>
            <Film size={32} strokeWidth={1.5} className="mx-auto text-cream-400 mb-3" />
            <p className="font-semibold text-maroon-900">Henüz video eklenmemiş</p>
            <p className="text-sm text-maroon-700/60 mt-1">Sanatçı/fotoğrafçı isen video şart — performansını göster</p>
          </Empty>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map(m => (
              <VideoTile
                key={m.id}
                media={m}
                onDelete={() => handleDelete(m.id)}
              />
            ))}
          </div>
        )}
      </Section>

      {/* Lightbox preview */}
      {previewMedia && (
        <div
          className="fixed inset-0 z-50 bg-maroon-900/95 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewMedia(null)}
        >
          <button
            onClick={() => setPreviewMedia(null)}
            className="absolute top-4 right-4 w-12 h-12 flex items-center justify-center bg-cream-50/10 hover:bg-cream-50/20 text-cream-50 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
          <img
            src={resolveMediaUrl(previewMedia.url || previewMedia.dosyaUrl)}
            alt={previewMedia.title || 'Önizleme'}
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-card-hover"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </VendorLayout>
  );
}

function Section({ title, count, icon, children }) {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-terra-500">{icon}</span>
        <h2 className="h-display text-xl text-maroon-900">{title}</h2>
        <span className="px-2 py-0.5 bg-cream-200 text-maroon-700 text-xs font-semibold rounded-full">
          {count}
        </span>
      </div>
      {children}
    </section>
  );
}

function Empty({ children }) {
  return (
    <div className="bg-cream-50 rounded-2xl p-10 text-center border border-dashed border-cream-300">
      {children}
    </div>
  );
}

function PhotoTile({ media, onDelete, onSetThumbnail, onPreview, isThumbnail }) {
  return (
    <div className="relative group aspect-square rounded-xl overflow-hidden bg-cream-200 shadow-soft hover:shadow-card transition-shadow">
      <img
        src={resolveMediaUrl(media.url || media.dosyaUrl)}
        alt={media.title || media.baslik || 'Foto'}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
        onClick={onPreview}
      />

      {isThumbnail && (
        <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 bg-saffron-500 text-maroon-900 text-xs font-bold rounded-md shadow-sm">
          <Star size={10} fill="currentColor" /> KAPAK
        </span>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-maroon-900/80 via-maroon-900/0 to-maroon-900/0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2 gap-1">
        {!isThumbnail && (
          <button
            onClick={(e) => { e.stopPropagation(); onSetThumbnail(); }}
            className="flex-1 px-2 py-1.5 bg-saffron-500 hover:bg-saffron-400 text-maroon-900 text-xs font-bold rounded-md shadow-sm transition-colors flex items-center justify-center gap-1"
          >
            <Star size={11} /> Kapak Yap
          </button>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-md shadow-sm transition-colors"
          aria-label="Sil"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function VideoTile({ media, onDelete }) {
  return (
    <div className="relative group rounded-xl overflow-hidden bg-maroon-900 shadow-soft hover:shadow-card transition-shadow">
      <video
        src={resolveMediaUrl(media.url || media.dosyaUrl)}
        controls
        preload="metadata"
        className="w-full aspect-video bg-black"
      />
      <div className="px-3 py-2 bg-cream-50 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-maroon-800 truncate flex-1">
          {media.title || media.baslik || 'Video'}
        </p>
        <button
          onClick={onDelete}
          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-md transition-colors flex-shrink-0"
          aria-label="Sil"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}