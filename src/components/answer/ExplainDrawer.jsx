import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { formatDuration, formatNumber } from "../../utils/format";
import ExecutionFlowGraph from "../ExecutionFlowGraph";
import Drawer from "../ui/Drawer";
import ErrorBoundary from "../ui/ErrorBoundary";

export default function ExplainDrawer({ answer, onClose }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(answer.sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <Drawer
      open={!!answer}
      onClose={onClose}
      title="How this was calculated"
      subtitle={answer?.query}
    >
      {answer && (
        <div className="space-y-7">
          <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm leading-relaxed text-brand-900">
            Every answer comes from a real query on your data — nothing is
            guessed. Here&apos;s exactly what ran, so you can verify it.
          </p>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-3">
                Generated SQL
              </h3>
              {answer.sql && (
                <button
                  onClick={copy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2 transition hover:text-ink"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-brand-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              )}
            </div>
            {answer.sql ? (
              <pre className="thin-scroll max-h-72 overflow-auto rounded-xl bg-rail p-4 font-mono text-[12.5px] leading-relaxed text-emerald-100/90">
                {answer.sql}
              </pre>
            ) : (
              <p className="rounded-xl border border-dashed border-line-strong p-4 text-sm text-ink-3">
                This answer was computed directly from dataset statistics, so
                there is no SQL to show.
              </p>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-3">
              Run details
            </h3>
            <dl className="grid grid-cols-3 gap-3">
              {[
                ["Rows returned", formatNumber(answer.rowCount)],
                ["Time", formatDuration(answer.executionTime) ?? "—"],
                ["Source", answer.cached ? "Cache" : "Live query"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-line bg-sunken px-3 py-2.5">
                  <dt className="text-[11px] text-ink-3">{k}</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {answer.executionFlow.length > 0 && (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-3">
                Pipeline
              </h3>
              <ErrorBoundary>
                <ExecutionFlowGraph executionFlow={answer.executionFlow} />
              </ErrorBoundary>
            </section>
          )}
        </div>
      )}
    </Drawer>
  );
}
