/**
 * App.jsx — Ana Router & Layout Yapısı
 * 3 Panel:
 *   1. Kullanıcı Arayüzü  → Layout (Navbar + Footer) ile sarılı
 *   2. Admin Paneli       → ProtectedRoute(ADMIN) → kendi layout'u var
 *   3. Vendor Paneli      → ProtectedRoute(VENDOR) → kendi layout'u var
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';

/* Layouts & Guards */
import Layout from './components/common/Layout';
import { ProtectedRoute, NotFoundPage, ForbiddenPage } from './components/common/ProtectedRoute';

/* Kullanıcı Sayfaları */
import HomePage         from './pages/HomePage';
import MekanlarPage     from './pages/MekanlarPage';
import DetayPage        from './pages/detail/DetayPage';
import GirisPage        from './pages/GirisPage';
import KayitPage        from './pages/KayitPage';
import FavorilerPage    from './pages/FavorilerPage';
import RezervasyonlarimPage from './pages/RezervasyonlarimPage';

/* Admin Paneli */
import AdminDashboard   from './pages/admin/AdminDashboard';

/* Vendor (Mekan) Paneli */
import VendorDashboard  from './pages/vendor/VendorDashboard';

/* Global CSS is imported in main.jsx */;

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* ==========================================
              KULLANICI ARAYÜZLERİ — Navbar + Footer
          ========================================== */}
          <Route element={<Layout />}>
            {/* Ana Sayfa */}
            <Route index element={<HomePage />} />

            {/* Mekan Listeleme & Arama */}
            <Route path="mekanlar" element={<MekanlarPage />} />

            {/* Mekan Detay */}
            <Route path="mekanlar/:id" element={<DetayPage />} />

            {/* Auth */}
            <Route path="giris"  element={<GirisPage />} />
            <Route path="kayit"  element={<KayitPage />} />

            {/* Kullanıcıya özel — giriş zorunlu */}
            <Route
              path="favoriler"
              element={
                <ProtectedRoute>
                  <FavorilerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="rezervasyonlarim"
              element={
                <ProtectedRoute>
                  <RezervasyonlarimPage />
                </ProtectedRoute>
              }
            />

            {/* Hata sayfaları */}
            <Route path="403"  element={<ForbiddenPage />} />
            <Route path="*"    element={<NotFoundPage />} />
          </Route>

          {/* ==========================================
              ADMIN PANELİ — Kendi tam-sayfa layout'u
          ========================================== */}
          <Route
            path="admin/*"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ==========================================
              VENDOR PANELİ — Kendi tam-sayfa layout'u
          ========================================== */}
          <Route
            path="vendor/*"
            element={
              <ProtectedRoute requiredRole="VENDOR">
                <VendorDashboard />
              </ProtectedRoute>
            }
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}