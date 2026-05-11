import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import HomePage from './pages/HomePage';
import CategoryListPage from './pages/CategoryListPage';
import BusinessDetailPage from './pages/BusinessDetailPage';
import AddBusinessPage from './pages/AddBusinessPage';
import NotFoundPage from './pages/NotFoundPage';

import LoginPage from './pages/LoginPage';

const AdminDashboard     = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminBusinessList  = lazy(() => import('./pages/admin/AdminBusinessList'));
const AdminBusinessForm  = lazy(() => import('./pages/admin/AdminBusinessForm'));
const AdminIncomplete    = lazy(() => import('./pages/admin/AdminIncomplete'));
const AdminVendors       = lazy(() => import('./pages/admin/AdminVendors'));
const AdminCities        = lazy(() => import('./pages/admin/AdminCities'));

const VendorDashboard    = lazy(() => import('./pages/vendor/VendorDashboard'));
const VendorProfile      = lazy(() => import('./pages/vendor/VendorProfile'));
const VendorMedia        = lazy(() => import('./pages/vendor/VendorMedia'));
const VendorAvailability = lazy(() => import('./pages/vendor/VendorAvailability'));
const VendorPrices       = lazy(() => import('./pages/vendor/VendorPrices'));
const VendorServices     = lazy(() => import('./pages/vendor/VendorServices'));

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-cream-50 text-ink">
      <ScrollToTop />
      <Navbar />

      <main className="flex-1">
        <Suspense fallback={<div className="py-32 flex justify-center"><LoadingSpinner /></div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/kategori/:slug" element={<CategoryListPage />} />
            <Route path="/isletme/:id" element={<BusinessDetailPage />} />
            <Route path="/isletme-ekle" element={<AddBusinessPage />} />
            <Route path="/giris" element={<LoginPage />} />

            {/* ADMIN */}
            <Route path="/admin" element={
              <ProtectedRoute role="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            } />

            <Route path="/admin/isletmeler" element={
              <ProtectedRoute role="ADMIN">
                <AdminBusinessList />
              </ProtectedRoute>
            } />

            <Route path="/admin/isletme/yeni" element={
              <ProtectedRoute role="ADMIN">
                <AdminBusinessForm />
              </ProtectedRoute>
            } />

            <Route path="/admin/isletme/:id/duzenle" element={
              <ProtectedRoute role="ADMIN">
                <AdminBusinessForm />
              </ProtectedRoute>
            } />

            <Route path="/admin/eksikler" element={
              <ProtectedRoute role="ADMIN">
                <AdminIncomplete />
              </ProtectedRoute>
            } />

            <Route path="/admin/vendorlar" element={
              <ProtectedRoute role="ADMIN">
                <AdminVendors />
              </ProtectedRoute>
            } />

            <Route path="/admin/sehirler" element={
              <ProtectedRoute role="ADMIN">
                <AdminCities />
              </ProtectedRoute>
            } />

            {/* ANALYTICS */}
            <Route path="/admin/analytics" element={
              <ProtectedRoute role="ADMIN">
                <AdminAnalyticsPage />
              </ProtectedRoute>
            } />

            {/* VENDOR */}
            <Route path="/panel" element={
              <ProtectedRoute role="VENDOR">
                <VendorDashboard />
              </ProtectedRoute>
            } />

            <Route path="/panel/profil" element={
              <ProtectedRoute role="VENDOR">
                <VendorProfile />
              </ProtectedRoute>
            } />

            <Route path="/panel/medya" element={
              <ProtectedRoute role="VENDOR">
                <VendorMedia />
              </ProtectedRoute>
            } />

            <Route path="/panel/musaitlik" element={
              <ProtectedRoute role="VENDOR">
                <VendorAvailability />
              </ProtectedRoute>
            } />

            <Route path="/panel/fiyatlar" element={
              <ProtectedRoute role="VENDOR">
                <VendorPrices />
              </ProtectedRoute>
            } />

            <Route path="/panel/hizmetler" element={
              <ProtectedRoute role="VENDOR">
                <VendorServices />
              </ProtectedRoute>
            } />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

export default App;