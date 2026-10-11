import {
  AreaChart,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  ChartBar,
  Check,
  Copy,
  Download,
  LineChart,
  PieChart,
  Table2,
  ThumbsDown,
  ThumbsUp,
  Workflow,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { downloadCsv, slugify } from "../../utils/exportCsv";
import { formatDuration, formatNumber } from "../../utils/format";
import ErrorBoundary from "../ui/ErrorBoundary";
import AnswerChart from "./AnswerChart";
import AnswerTable from "./AnswerTable";

const VIEW_OPTIONS = [
  { id: "column", label: "Columns", icon: BarChart3 },
  { id: "bar", label: "Bars", icon: ChartBar },
  { id: "line", label: "Line", icon: LineChart },
  { id: "area", label: "Area", icon: AreaChart },
  { id: "pie", label: "Share", icon: PieChart },
  { id: "table", label: "Table", icon: Table2 },
];

function ActionButton({ icon: Icon, label, onClick, active, tone, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title ?? label}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
        active
          ? "bg-brand-50 text-brand-700"
          : tone === "good"
            ? "text-brand-700 hover:bg-brand-50"
            : "text-ink-2 hover:bg-sunken hover:text-ink"
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function MetricTiles({ metrics }) {
  if (metrics.length === 1) {
    return (
      <div className="rounded-xl border border-line bg-sunken px-6 py-7">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-3">
          {metrics[0].label}
        </p>
        <p className="mt-1 font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
          {formatNumber(metrics[0].value)}
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {metrics.map((m) => (
        <div key={m.label} className="rounded-xl border border-line bg-sunken px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-ink-3">
            {m.label}
          </p>
          <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
            {formatNumber(m.value)}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function AnswerCard({
  answer,
  variant = "thread",
  pinned = false,
  onTogglePin,
  onExplain,
  onRate,
}) {
  const toast = useToast();
  const canChart = answer.plottable;
  const [view, setView] = useState(canChart ? answer.chartType : "table");
  const [rating, setRating] = useState(0);
  const [copied, setCopied] = useState(false);

  const options = VIEW_OPTIONS.filter(
    (o) => o.id !== "pie" || (answer.rows.length <= 12 && answer.rows.every((r) => Number(r[1]) >= 0)),
  );
  const hasVisual = !!answer.metrics?.length || answer.rows.length > 0;

  const copySql = async () => {
    try {
      await navigator.clipboard.writeText(answer.sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't access the clipboard");
    }
  };

  const exportCsv = () => {
    const rows = answer.metrics
      ? [answer.metrics.map((m) => m.value)]
      : answer.rows;
    const columns = answer.metrics
      ? answer.metrics.map((m) => m.label)
      : answer.columns;
    downloadCsv(slugify(answer.query), columns, rows);
    toast.success("CSV downloaded");
  };

  const rate = (value) => {
    setRating(value);
    onRate?.(value);
  };

  return (
    <article className="animate-rise overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      {variant === "board" && (
        <header className="border-b border-line bg-sunken px-5 py-3">
          <p className="text-sm font-semibold text-ink">{answer.query}</p>
        </header>
      )}

      <div className="space-y-5 p-5 sm:p-6">
        {answer.summary && (
          <p className="text-[15px] leading-relaxed text-ink">{answer.summary}</p>
        )}

        {hasVisual ? (
          <div>
            {!answer.metrics && (
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs text-ink-3">
                  {formatNumber(answer.rowCount)}{" "}
                  {answer.rowCount === 1 ? "result" : "results"}
                </p>
                <div
                  role="tablist"
                  aria-label="Visualization"
                  className="inline-flex rounded-lg border border-line bg-sunken p-0.5"
                >
                  {options
                    .filter((o) => o.id === "table" || canChart)
                    .map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        role="tab"
                        aria-selected={view === id}
                        title={label}
                        onClick={() => setView(id)}
                        className={`rounded-md p-1.5 transition ${
                          view === id
                            ? "bg-surface text-brand-700 shadow-card"
                            : "text-ink-3 hover:text-ink"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="sr-only">{label}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <ErrorBoundary>
              {answer.metrics ? (
                <MetricTiles metrics={answer.metrics} />
              ) : view === "table" || !canChart ? (
                <AnswerTable columns={answer.columns} rows={answer.rows} />
              ) : (
                <AnswerChart type={view} answer={answer} />
              )}
            </ErrorBoundary>
          </div>
        ) : (
          !answer.summary && (
            <p className="rounded-xl border border-dashed border-line-strong bg-sunken px-4 py-6 text-center text-sm text-ink-3">
              No rows matched this question. Try widening the filter or the time range.
            </p>
          )
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-x-1 gap-y-1 border-t border-line px-3 py-2">
        <ActionButton
          icon={pinned ? BookmarkCheck : Bookmark}
          label={pinned ? "Pinned" : "Pin to board"}
          active={pinned}
          onClick={onTogglePin}
        />
        {hasVisual && (
          <ActionButton icon={Download} label="Export CSV" onClick={exportCsv} />
        )}
        {answer.sql && (
          <ActionButton
            icon={copied ? Check : Copy}
            label={copied ? "Copied" : "Copy SQL"}
            tone={copied ? "good" : undefined}
            onClick={copySql}
          />
        )}
        {(answer.sql || answer.executionFlow.length > 0) && onExplain && (
          <ActionButton icon={Workflow} label="How it was calculated" onClick={onExplain} />
        )}

        <div className="ml-auto flex items-center gap-3">
          <p className="hidden items-center gap-2 text-[11px] text-ink-3 sm:flex">
            {answer.cached && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                <Zap className="h-3 w-3" /> Instant
              </span>
            )}
            {formatDuration(answer.executionTime) && (
              <span className="font-mono">{formatDuration(answer.executionTime)}</span>
            )}
          </p>
          {variant === "thread" && onRate && (
            <div className="flex items-center">
              <button
                type="button"
                aria-label="Helpful"
                aria-pressed={rating === 5}
                onClick={() => rate(5)}
                className={`rounded-lg p-1.5 transition ${
                  rating === 5 ? "bg-brand-50 text-brand-700" : "text-ink-3 hover:bg-sunken hover:text-ink"
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Not helpful"
                aria-pressed={rating === 1}
                onClick={() => rate(1)}
                className={`rounded-lg p-1.5 transition ${
                  rating === 1 ? "bg-rose-50 text-rose-600" : "text-ink-3 hover:bg-sunken hover:text-ink"
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </footer>
    </article>
  );
}
