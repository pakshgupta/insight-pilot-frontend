import { AlertTriangle, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

// Modal confirmation for destructive actions. `confirmText`, when given, must
// be typed exactly before the action unlocks.
export default function ConfirmDialog({
  title,
  body,
  confirmLabel = "Delete",
  confirmText,
  onConfirm,
  onClose,
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const locked = confirmText != null && typed.trim() !== confirmText;

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong");
      setBusy(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" onClick={() => !busy && onClose()} />
      <div role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full max-w-md animate-pop rounded-2xl bg-surface p-6 shadow-pop">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            <div className="mt-1.5 text-sm leading-relaxed text-ink-2">{body}</div>
          </div>
        </div>

        {confirmText != null && (
          <label className="mt-5 block text-xs text-ink-3">
            Type <span className="font-mono font-semibold text-ink">{confirmText}</span> to confirm
            <input
              autoFocus
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !locked && !busy && run()}
              className="mt-1.5 w-full rounded-lg border border-line bg-sunken px-3 py-2 text-sm text-ink outline-none transition focus:border-rose-400 focus:bg-surface"
            />
          </label>
        )}

        {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={busy}
            className="rounded-xl px-4 py-2 text-sm font-medium text-ink-2 transition hover:bg-sunken hover:text-ink"
          >
            Cancel
          </button>
          <button
            onClick={run}
            disabled={locked || busy}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
