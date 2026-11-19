import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  Copy,
  Crosshair,
  Flame,
  GitCompare,
  Lightbulb,
  PieChart,
  RefreshCw,
  ShieldAlert,
  Star,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { useFindings } from "../../hooks/useFindings";
import { formatCompact } from "../../utils/format";
import Sparkline from "../ui/Sparkline";

const KIND_ICON = {
  change: Activity,
  driver: Crosshair,
  record: Trophy,
  streak: Flame,
  concentration: PieChart,
  standout: Star,
  correlation: GitCompare,
  quality: ShieldAlert,
};

// Status tones always ship with an icon + a word, never color alone.
const TONE = {
  positive: { icon: TrendingUp, word: "Up", chip: "bg-brand-50 text-brand-700", rule: "bg-brand-500" },
  negative: { icon: TrendingDown, word: "Down", chip: "bg-rose-50 text-rose-700", rule: "bg-rose-500" },
  warning: { icon: AlertTriangle, word: "Heads up", chip: "bg-amber-50 text-amber-800", rule: "bg-amber-500" },
  neutral: { icon: Lightbulb, word: "Insight", chip: "bg-sunken text-ink-2", rule: "bg-ink-3" },
};

const money = (v, monetary) => `${v < 0 ? "-" : ""}${monetary ? "$" : ""}${formatCompact(Math.abs(v))}`;
const signed = (v, monetary) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${money(Math.abs(v), monetary)}`;
const pct = (r) => `${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r * 100) >= 10 ? Math.round(Math.abs(r * 100)) : Math.abs(r * 100).toFixed(1)}%`;

function ToneChip({ tone, children }) {
  const t = TONE[tone] ?? TONE.neutral;
  const Icon = t.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${t.chip}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {children ?? t.word}
    </span>
  );
}

function Eyebrow({ finding }) {
  const Icon = KIND_ICON[finding.kind] ?? Lightbulb;
  return (
    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {finding.eyebrow}
    </p>
  );
}

function AskLink({ question, onAsk }) {
  return (
    <button
      onClick={() => onAsk(question)}
      title={question}
      className="no-print group/ask inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-brand-700 transition hover:text-brand-900"
    >
      Dig deeper
      <ArrowRight className="h-3.5 w-3.5 transition group-hover/ask:translate-x-0.5" />
    </button>
  );
}

// Meter list: name, bar and figure per row, bars aligned. Share of the whole.
function ShareList({ segments, monetary }) {
  return (
    <ul className="mt-4 space-y-2">
      {segments.map((s) => (
        <li key={s.label} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 text-xs">
          <span className="truncate text-ink-2" title={s.label}>{s.label}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-brand-100">
            <span className="block h-full rounded-full bg-brand-600" style={{ width: `${Math.max(2, s.share * 100)}%` }} />
          </span>
          <span className="w-24 text-right font-mono tabular-nums text-ink">
            {money(s.value, monetary)} <span className="text-ink-3">{Math.round(s.share * 100)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Diverging bars around a neutral midline: gains right, losses left. The sign
// is printed too, so polarity never depends on color.
function DeltaList({ segments, monetary }) {
  const max = Math.max(...segments.map((s) => Math.abs(s.value)), 1);
  return (
    <ul className="mt-4 space-y-2">
      {segments.map((s) => {
        const w = (Math.abs(s.value) / max) * 50;
        const up = s.value > 0;
        return (
          <li key={s.label} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 text-xs">
            <span className="truncate text-ink-2" title={s.label}>{s.label}</span>
            <span className="relative h-3">
              <span className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
              <span
                className={`absolute top-1/2 h-1.5 -translate-y-1/2 ${up ? "rounded-r-full bg-brand-600" : "rounded-l-full bg-rose-500"}`}
                style={up ? { left: "50%", width: `${w}%` } : { right: "50%", width: `${w}%` }}
              />
            </span>
            <span className={`w-20 text-right font-mono tabular-nums ${up ? "text-brand-700" : "text-rose-700"}`}>
              {signed(s.value, monetary)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function HeroFinding({ finding, monetary, onAsk }) {
  const tone = TONE[finding.tone] ?? TONE.neutral;
  return (
    <article className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-7">
      <span className={`absolute inset-y-0 left-0 w-1 ${tone.rule}`} aria-hidden />
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-xl">
          <Eyebrow finding={finding} />
          <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-ink sm:text-2xl">
            {finding.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{finding.detail}</p>
          <div className="mt-4">
            <AskLink question={finding.ask} onAsk={onAsk} />
          </div>
        </div>
        <div className="shrink-0 md:text-right">
          <p className="font-sans text-[44px] font-semibold leading-none tracking-tight text-ink tabular-nums">
            {finding.valueLabel ?? money(finding.value, monetary)}
          </p>
          {finding.delta != null && (
            <div className="mt-2 md:flex md:justify-end">
              <ToneChip tone={finding.tone}>{pct(finding.delta)} vs prior period</ToneChip>
            </div>
          )}
          {finding.spark?.length > 1 && (
            <Sparkline
              values={finding.spark}
              width={220}
              height={52}
              format={(v) => money(v, monetary)}
              accent={finding.tone === "negative" ? "var(--color-rose-500, #f43f5e)" : "var(--color-brand-600)"}
              className="mt-4 md:ml-auto"
            />
          )}
        </div>
      </div>
    </article>
  );
}

function FindingCard({ finding, monetary, onAsk }) {
  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:border-line-strong hover:shadow-raised">
      <div className="flex items-start justify-between gap-3">
        <Eyebrow finding={finding} />
        <ToneChip tone={finding.tone} />
      </div>
      <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-ink">{finding.title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{finding.detail}</p>
      {finding.segments?.length > 0 &&
        (finding.segmentsKind === "delta" ? (
          <DeltaList segments={finding.segments} monetary={monetary} />
        ) : (
          <ShareList segments={finding.segments} monetary={monetary} />
        ))}
      <div className="mt-auto pt-4">
        <AskLink question={finding.ask} onAsk={onAsk} />
      </div>
    </article>
  );
}

const toPlainText = (findings, datasetName) =>
  [`Key findings — ${datasetName}`, "", ...findings.map((f) => `• ${f.title}. ${f.detail}`)].join("\n");

export default function KeyFindings({ datasetId, datasetName, onAsk, actions = null }) {
  const toast = useToast();
  const { data, loading, error, reload } = useFindings(datasetId);
  const [copied, setCopied] = useState(false);

  const findings = data?.findings ?? [];
  const monetary = !!data?.context?.monetary;
  const [hero, ...rest] = findings[0]?.kind === "change" ? findings : [null, ...findings];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toPlainText(findings, datasetName));
      setCopied(true);
      toast.success("Findings copied — paste them anywhere");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy to the clipboard");
    }
  };

  return (
    <section className="space-y-4" aria-labelledby="findings-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="findings-heading" className="text-lg font-semibold tracking-tight text-ink">
            Key findings
          </h2>
          <p className="mt-0.5 text-sm text-ink-3">
            {data?.context?.period
              ? `What changed in ${data.context.period.current} compared with ${data.context.period.previous}, and why.`
              : "The most important things we found in this data."}
          </p>
        </div>
        <div className="no-print flex items-center gap-2">
          {actions}
        {findings.length > 0 && (
          <button
            onClick={copy}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 shadow-card transition hover:border-line-strong hover:text-ink"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-brand-600" /> : <Copy className="h-3.5 w-3.5" />}
            Copy summary
          </button>
        )}
        </div>
      </div>

      {loading && (
        <div className="space-y-4">
          <div className="skeleton h-[188px] rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-[170px] rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>Couldn&apos;t analyze this dataset right now ({error}).</span>
          <button onClick={reload} className="inline-flex items-center gap-1.5 font-medium hover:underline">
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      {!loading && !error && findings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-6 text-sm text-ink-3">
          Nothing stood out automatically. Add a date column and a numeric column to unlock trend and driver analysis, or ask a question directly.
        </div>
      )}

      {!loading && findings.length > 0 && (
        <div className="stagger space-y-4">
          {hero && <HeroFinding finding={hero} monetary={monetary} onAsk={onAsk} />}
          {rest.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((f) => (
                <FindingCard key={f.id} finding={f} monetary={monetary} onAsk={onAsk} />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
