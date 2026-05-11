import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 py-16">
      <div className="text-center max-w-md w-full">
        {/* Big editorial 404 */}
        <p className="font-display italic font-light text-rose-500/15
                      text-[8rem] sm:text-[11rem] md:text-[13rem]
                      leading-[0.85] tracking-tightest select-none">
          404
        </p>

        <h1 className="h-display text-3xl md:text-4xl text-ink mt-2 md:mt-4 mb-3 text-balance">
          Aradığın sayfa <span className="display-italic text-rose-600">kaybolmuş</span>
        </h1>
        <p className="text-stone-600 mb-8 text-pretty max-w-sm mx-auto">
          Belki yanlış URL, belki de o işletme artık platformda değil.
          Ana sayfaya dönüp baştan başlayalım.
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
    </section>
  );
}