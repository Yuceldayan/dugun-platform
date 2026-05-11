import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/giris" state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    // Yanlış rol — kendi paneline yönlendir
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'VENDOR') return <Navigate to="/panel" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
