/**
 * Toast Notification Component
 */
import { useEffect } from 'react';
import './Toast.css';

const ICONS = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="toast-container" role="region" aria-label="Bildirimler" aria-live="polite">
      {toasts.map(t => (
        <Toast key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

function Toast({ toast, onRemove }) {
  return (
    <div
      className={`toast toast--${toast.type}`}
      role="alert"
    >
      <span className="toast__icon" aria-hidden="true">{ICONS[toast.type] || 'ℹ️'}</span>
      <span className="toast__msg">{toast.message}</span>
      <button
        className="toast__close"
        onClick={() => onRemove(toast.id)}
        aria-label="Bildirimi kapat"
      >×</button>
    </div>
  );
}
