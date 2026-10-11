import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerStatus } from "../../hooks/useServerStatus";

const STEPS = [
  "Understanding your question",
  "Writing the query",
  "Running it on your data",
  "Building the visual",
];
const STEP_MS = 2600;

// Shown while an answer is being produced. Steps advance on a timer (the API
// is not streaming) but the copy is honest about what happens in the pipeline.
export default function ThinkingIndicator({ startedAt }) {
  const [elapsed, setElapsed] = useState(0);
  const { isWarming } = useServerStatus();

  useEffect(() => {
    const id = setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
      500,
    );
    return () => clearInterval(id);
  }, [startedAt]);

  const active = Math.min(STEPS.length - 1, Math.floor((elapsed * 1000) / STEP_MS));

  return (
    <div className="animate-rise rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-center gap-2.5">
        <span className="flex gap-1" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="typing-dot h-1.5 w-1.5 rounded-full bg-brand-500"
              style={{ animationDelay: `${i * 0.16}s` }}
            />
          ))}
        </span>
        <p className="text-sm font-medium text-ink">Analyzing your data</p>
        <span className="ml-auto font-mono text-xs tabular-nums text-ink-3">
          {elapsed}s
        </span>
      </div>

      <ul className="mt-4 space-y-2">
        {STEPS.map((label, i) => {
          const done = i < active;
          const current = i === active;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-sm transition-colors ${
                done ? "text-ink-3" : current ? "text-ink" : "text-ink-3/50"
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center">
                {done ? (
                  <Check className="h-3.5 w-3.5 text-brand-600" />
                ) : current ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                )}
              </span>
              {label}
            </li>
          );
        })}
      </ul>

      {(isWarming || elapsed >= 12) && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {isWarming
            ? "The server is waking up from sleep (free hosting) — your question is queued and will run automatically."
            : "Complex questions can take a little longer. Hang tight."}
        </p>
      )}
    </div>
  );
}
