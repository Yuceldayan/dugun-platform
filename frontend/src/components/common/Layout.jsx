/**
 * Layout — Outlet tabanlı, App.jsx ile uyumlu
 */
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { ToastContainer } from '../ui/Toast';
import { useToast } from '../../hooks/useToast';
import { createContext, useContext } from 'react';

const ToastContext = createContext(null);
export const useToastCtx = () => useContext(ToastContext);

export default function Layout() {
  const toast = useToast();

  return (
    <ToastContext.Provider value={toast.showToast}>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, paddingTop: '80px' }}>
          <Outlet />
        </main>
        <Footer />
        <ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
      </div>
    </ToastContext.Provider>
  );
}
