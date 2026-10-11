import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { ToastContext } from "./ToastContext";

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-brand-400" />,
  error: <AlertCircle className="h-4 w-4 text-rose-400" />,
  info: <Info className="h-4 w-4 text-sky-300" />,
};

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (kind, message, ms = 3800) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      setTimeout(() => dismiss(id), ms);
    },
    [dismiss],
  );

  const api = useMemo(
    () => ({
      success: (m) => push("success", m),
      error: (m) => push("error", m, 6000),
      info: (m) => push("info", m),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto flex max-w-md animate-pop items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-pop"
          >
            {ICONS[t.kind]}
            <span className="leading-snug">{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="ml-1 rounded p-0.5 text-white/50 transition hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
