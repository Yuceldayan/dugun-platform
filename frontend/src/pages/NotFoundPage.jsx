import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="font-display text-9xl md:text-[180px] font-light text-terra-500/20 leading-none">
          404
        </p>
        <h1 className="h-display text-3xl md:text-4xl text-maroon-900 mt-4 mb-3">
          Aradığın sayfa kaybolmuş
        </h1>
        <p className="text-maroon-700/70 mb-8">
          Belki yanlış URL, belki de o işletme artık platformda değil.
          Ana sayfaya dönüp baştan başla.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={18} /> Ana Sayfa
          </Link>
          <Link to="/kategori/sanatcilar" className="btn-secondary">
            <Search size={18} /> Hizmet Bul
          </Link>
        </div>
      </div>
    </div>
  );
}
