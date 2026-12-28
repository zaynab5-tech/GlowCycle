import { Undo2, X } from 'lucide-react';
import { useGlowCycle } from '../context/GlowCycleContext';

export function ToastRegion() {
  const { toasts, dismissToast } = useGlowCycle();

  return (
    <div className="gc-toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className="gc-toast">
          <span>{toast.message}</span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {toast.onUndo && (
              <button
                type="button"
                className="gc-toast__action"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
              >
                <Undo2 size={14} aria-hidden="true" />
                {toast.undoLabel ?? 'Undo'}
              </button>
            )}
            <button
              type="button"
              className="gc-toast__close"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
