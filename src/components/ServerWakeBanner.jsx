import { Coffee } from "lucide-react";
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
      className="mb-5 animate-rise rounded-xl border border-amber-200 bg-amber-50 p-3.5"
    >
      <div className="flex items-center gap-2.5">
        <Coffee className="h-4 w-4 shrink-0 text-amber-600" />
        <p className="text-sm font-medium text-amber-900">
          Waking up the server…
        </p>
        <span className="ml-auto font-mono text-xs tabular-nums text-amber-700">
          {elapsedSeconds}s
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-amber-800/90">
        This demo runs on free hosting that sleeps when idle, so the first
        request can take up to a minute. We&apos;ll continue automatically —
        no need to retry.
      </p>
      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-amber-100">
        <div
          className="h-full rounded-full bg-amber-500 transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
