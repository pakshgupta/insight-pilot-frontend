import { useServerStatus } from "../hooks/useServerStatus";

// Honest status message while the free-tier backend boots (~30-60s).
export default function ServerWakeBanner() {
  const { isWarming, elapsedSeconds } = useServerStatus();

  if (!isWarming) return null;

  const progress = Math.min(95, Math.round((elapsedSeconds / 50) * 100));

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded"
    >
      <p className="text-sm text-amber-900">
        <strong>Waking up the server…</strong> ({elapsedSeconds}s)
      </p>
      <p className="text-xs text-amber-700 mt-1">
        This demo runs on free hosting that sleeps when idle, so the first
        request can take up to a minute. You don&apos;t need to do anything —
        we&apos;ll continue automatically.
      </p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
