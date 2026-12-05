import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function ToastStack({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} color="#34d399" />
          ) : (
            <AlertCircle size={18} color="#f87171" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}

