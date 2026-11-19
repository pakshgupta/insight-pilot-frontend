import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Copy,
  Hash,
  RefreshCw,
  Search,
  Tag,
  Type,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useProfile } from "../../hooks/useFindings";
import { formatCompact, formatNumber, toneForCompleteness } from "../../utils/format";
import Meter from "../ui/Meter";

const TYPES = {
  NUMBER: { label: "Number", icon: Hash },
  DATE: { label: "Date", icon: Calendar },
  CATEGORY: { label: "Category", icon: Tag },
  TEXT: { label: "Text", icon: Type },
};

const fmtDate = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    : "—";
};

const num = (v, monetary) =>
  v == null || !Number.isFinite(Number(v)) ? "—" : `${monetary ? "$" : ""}${formatCompact(v)}`;

function HealthSummary({ profile }) {
  const { health, rowCount, duplicates, columns } = profile;
  const score = health?.score ?? 0;
  const tone = score >= 90 ? "brand" : score >= 70 ? "warning" : "danger";
  const verdict =
    score >= 90 ? "Analysis-ready" : score >= 70 ? "Mostly reliable" : "Needs cleanup";
  const VerdictIcon = score >= 90 ? CheckCircle2 : AlertTriangle;
  const gaps = columns.filter((c) => c.nullPercentage >= 10).length;
  const byType = Object.keys(TYPES).map((t) => [t, columns.filter((c) => c.type === t).length]);

  return (
    <section className="grid gap-4 lg:grid-cols-[1.2fr_2fr]">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-card">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">Data health</p>
        <div className="mt-2 flex items-end gap-3">
          <span className="text-[48px] font-semibold leading-none tracking-tight text-ink tabular-nums">{score}</span>
          <span className="pb-1.5 text-sm text-ink-3">/ 100</span>
        </div>
        <p
          className={`mt-2 inline-flex items-center gap-1.5 text-sm font-medium ${
            tone === "brand" ? "text-brand-700" : tone === "warning" ? "text-amber-700" : "text-rose-700"
          }`}
        >
          <VerdictIcon className="h-4 w-4" /> {verdict}
        </p>
        <div className="mt-4">
          <Meter value={score / 100} tone={tone} size="lg" label="Data health score" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Rows", formatNumber(rowCount)],
          ["Complete cells", `${Math.round((health?.completeness ?? 0) * 100)}%`],
          ["Columns with gaps", gaps],
          ["Duplicate rows", formatNumber(duplicates)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface px-4 py-4 shadow-card">
            <p className="text-xs text-ink-3">{label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
          </div>
        ))}
        <div className="col-span-2 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 shadow-card sm:col-span-4">
          <span className="mr-1 text-xs text-ink-3">{columns.length} columns:</span>
          {byType
            .filter(([, n]) => n > 0)
            .map(([t, n]) => {
              const Icon = TYPES[t].icon;
              return (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-sunken px-2.5 py-1 text-xs font-medium text-ink-2">
                  <Icon className="h-3 w-3" /> {n} {TYPES[t].label.toLowerCase()}
                </span>
              );
            })}
        </div>
      </div>
    </section>
  );
}

function NumberSummary({ stats }) {
  const { min, max, mean, median } = stats;
  const span = Number(max) - Number(min);
  const pos = (v) => (span > 0 ? ((Number(v) - Number(min)) / span) * 100 : 50);
  const monetary = stats.isMonetary;
  return (
    <div>
      {/* Range strip: min → max with median (solid) and mean (ring) marked */}
      <div className="relative mt-1 h-6" aria-hidden>
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand-100" />
        {median != null && (
          <span className="absolute top-1/2 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-700" style={{ left: `${pos(median)}%` }} title="Median" />
        )}
        {mean != null && (
          <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-600 bg-surface" style={{ left: `${pos(mean)}%` }} title="Mean" />
        )}
      </div>
      <dl className="mt-1 grid grid-cols-4 gap-2 text-xs">
        {[
          ["Min", min],
          ["Median", median],
          ["Mean", mean],
          ["Max", max],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-ink-3">{k}</dt>
            <dd className="font-mono tabular-nums text-ink">{num(v, monetary)}</dd>
          </div>
        ))}
      </dl>
      {stats.hasOutliers && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-amber-700">
          <AlertTriangle className="h-3 w-3" /> Has outliers — averages may be skewed
        </p>
      )}
    </div>
  );
}

function CategorySummary({ stats }) {
  const top = (stats.topValues ?? []).slice(0, 4);
  if (!top.length) return <p className="text-xs text-ink-3">No values</p>;
  return (
    <ul className="space-y-1.5">
      {top.map((v) => (
        <li key={String(v.value)} className="grid grid-cols-[minmax(0,1fr)_5rem_2.5rem] items-center gap-2 text-xs">
          <span className="truncate text-ink-2" title={String(v.value)}>{String(v.value)}</span>
          <Meter value={(v.percentage ?? 0) / 100} label={`${v.value} share`} />
          <span className="text-right font-mono tabular-nums text-ink">{Math.round(v.percentage ?? 0)}%</span>
        </li>
      ))}
    </ul>
  );
}

function DateSummary({ stats }) {
  return (
    <dl className="grid grid-cols-3 gap-2 text-xs">
      <div>
        <dt className="text-ink-3">From</dt>
        <dd className="text-ink">{fmtDate(stats.min)}</dd>
      </div>
      <div>
        <dt className="text-ink-3">To</dt>
        <dd className="text-ink">{fmtDate(stats.max)}</dd>
      </div>
      <div>
        <dt className="text-ink-3">Span</dt>
        <dd className="text-ink">{stats.rangeInDays != null ? `${formatNumber(stats.rangeInDays)} days` : "—"}</dd>
      </div>
    </dl>
  );
}

function ColumnCard({ column, isMetric, isTime, onAsk }) {
  const meta = TYPES[column.type] ?? TYPES.TEXT;
  const Icon = meta.icon;
  const complete = 1 - column.nullPercentage / 100;
  const tone = toneForCompleteness(complete);

  const question =
    column.type === "NUMBER"
      ? `What is the distribution of ${column.name}?`
      : column.type === "CATEGORY"
        ? `Show the breakdown by ${column.name}`
        : column.type === "DATE"
          ? `How many records are there per month by ${column.name}?`
          : `What are the most common values of ${column.name}?`;

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card">
      <header className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sunken text-ink-2">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-ink" title={column.name}>{column.name}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-3">
            <span>{meta.label}</span>
            {column.distinct != null && <span>· {formatNumber(column.distinct)} distinct</span>}
          </p>
        </div>
        {(isMetric || isTime) && (
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-700">
            {isMetric ? "Key metric" : "Timeline"}
          </span>
        )}
      </header>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-ink-3">Completeness</span>
          <span className={`font-mono tabular-nums ${tone === "brand" ? "text-ink" : tone === "warning" ? "text-amber-700" : "text-rose-700"}`}>
            {Math.round(complete * 100)}%
            {column.nullCount > 0 && <span className="text-ink-3"> · {formatNumber(column.nullCount)} empty</span>}
          </span>
        </div>
        <Meter value={complete} tone={tone} label={`${column.name} completeness`} />
      </div>

      <div className="mt-4 flex-1">
        {column.type === "NUMBER" && <NumberSummary stats={column.stats} />}
        {column.type === "CATEGORY" && <CategorySummary stats={column.stats} />}
        {column.type === "DATE" && <DateSummary stats={column.stats} />}
        {column.type === "TEXT" && (
          <p className="truncate text-xs text-ink-3">
            e.g. {column.samples.slice(0, 2).map((s) => `“${s}”`).join(", ") || "—"}
          </p>
        )}
      </div>

      <button
        onClick={() => onAsk(question)}
        className="group mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-brand-700 transition hover:text-brand-900"
      >
        Explore this column <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
      </button>
    </article>
  );
}

export default function ProfileView({ dataset, onAsk }) {
  const { data: profile, loading, error, reload } = useProfile(dataset.id);
  const [type, setType] = useState("ALL");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("position");

  const columns = useMemo(() => {
    if (!profile) return [];
    const q = query.trim().toLowerCase();
    const list = profile.columns.filter(
      (c) => (type === "ALL" || c.type === type) && (!q || c.name.toLowerCase().includes(q)),
    );
    return sort === "gaps" ? [...list].sort((a, b) => b.nullPercentage - a.nullPercentage) : list;
  }, [profile, type, query, sort]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="skeleton h-[160px] rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-[220px] rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>Couldn&apos;t load the column profile ({error}).</span>
          <button onClick={reload} className="inline-flex items-center gap-1.5 font-medium hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const typeCounts = profile.columns.reduce((acc, c) => ({ ...acc, [c.type]: (acc[c.type] ?? 0) + 1 }), {});

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <HealthSummary profile={profile} />

        <div className="flex flex-wrap items-center gap-2">
          {["ALL", ...Object.keys(TYPES).filter((t) => typeCounts[t])].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              aria-pressed={type === t}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                type === t ? "bg-ink text-white" : "border border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink"
              }`}
            >
              {t === "ALL" ? `All ${profile.columns.length}` : `${TYPES[t].label} ${typeCounts[t]}`}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort columns"
              className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-2 outline-none focus:border-brand-500"
            >
              <option value="position">File order</option>
              <option value="gaps">Most gaps first</option>
            </select>
            <label className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a column…"
                className="w-44 rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs outline-none transition placeholder:text-ink-3 focus:border-brand-500"
              />
            </label>
          </div>
        </div>

        {columns.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong bg-surface p-8 text-center text-sm text-ink-3">
            No columns match.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {columns.map((c) => (
              <ColumnCard
                key={c.sqlName}
                column={c}
                isMetric={c.name === profile.primaryMetric}
                isTime={c.name === profile.timeColumn}
                onAsk={onAsk}
              />
            ))}
          </div>
        )}

        {profile.duplicates > 0 && (
          <p className="flex items-center gap-2 text-xs text-ink-3">
            <Copy className="h-3.5 w-3.5" />
            {formatNumber(profile.duplicates)} rows are exact copies of another row. Totals that sum across rows may be inflated.
          </p>
        )}
      </div>
    </div>
  );
}
