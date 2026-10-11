import { Check, FileSpreadsheet, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerStatus } from "../../hooks/useServerStatus";

const STEPS = [
  "Uploading file",
  "Reading rows and detecting column types",
  "Storing your data securely",
  "Preparing automatic insights",
];
const STEP_MS = 2200;

// Full-panel progress shown while a CSV is being ingested.
export default function UploadProgress({ fileName }) {
  const [elapsed, setElapsed] = useState(0);
  const { isWarming } = useServerStatus();

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed(Date.now() - start), 400);
    return () => clearInterval(id);
  }, []);

  const active = Math.min(STEPS.length - 1, Math.floor(elapsed / STEP_MS));

  return (
    <div className="flex h-full items-center justify-center px-4">
      <div className="w-full max-w-md animate-pop rounded-2xl border border-line bg-surface p-7 shadow-raised">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <FileSpreadsheet className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{fileName}</p>
            <p className="text-xs text-ink-3">Getting your workspace ready…</p>
          </div>
        </div>

        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-700 ease-out"
            style={{ width: `${Math.min(92, ((active + 1) / STEPS.length) * 92)}%` }}
          />
        </div>

        <ul className="mt-5 space-y-2.5">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-sm ${
                i < active ? "text-ink-3" : i === active ? "text-ink" : "text-ink-3/50"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center">
                {i < active ? (
                  <Check className="h-3.5 w-3.5 text-brand-600" />
                ) : i === active ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                )}
              </span>
              {label}
            </li>
          ))}
        </ul>

        {isWarming && (
          <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            The server is waking up from sleep — the upload will continue
            automatically.
          </p>
        )}
      </div>
    </div>
  );
}
