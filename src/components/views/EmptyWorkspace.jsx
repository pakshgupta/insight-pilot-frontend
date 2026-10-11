import { FileSpreadsheet, MessageSquare, Sparkles, Upload, Wand2 } from "lucide-react";
import { useRef } from "react";

const STEPS = [
  {
    icon: Upload,
    title: "Upload a CSV",
    body: "Sales, customers, operations — any table works. Drag it anywhere on this page.",
  },
  {
    icon: Wand2,
    title: "We profile it",
    body: "Columns, types, trends and outliers are detected automatically.",
  },
  {
    icon: MessageSquare,
    title: "Ask in plain English",
    body: "“Which region grew fastest?” — get the chart and the SQL behind it.",
  },
];

export default function EmptyWorkspace({ onUpload, onSample, uploading }) {
  const inputRef = useRef(null);

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center px-4 py-10 sm:px-6">
        <div className="stagger">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              <Sparkles className="h-3 w-3" /> Your data, minus the analyst queue
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Bring your data.
              <br />
              <span className="text-brand-700">Ask it anything.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-ink-2">
              Upload a spreadsheet and get instant answers, charts and trends in
              plain English — no SQL, no BI tool, no waiting on someone else.
            </p>
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="group mt-9 flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-line-strong bg-surface px-6 py-12 text-center transition hover:border-brand-500 hover:bg-brand-50/40 disabled:cursor-wait disabled:opacity-70"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:scale-105">
              <FileSpreadsheet className="h-6 w-6" />
            </span>
            <span className="mt-4 text-[15px] font-semibold text-ink">
              Drop a CSV here, or click to browse
            </span>
            <span className="mt-1 text-sm text-ink-3">
              .csv files · your data stays in your private workspace
            </span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              onUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <div className="my-6 flex items-center gap-4 text-xs text-ink-3">
            <span className="h-px flex-1 bg-line" /> no file handy?
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            disabled={uploading}
            onClick={onSample}
            className="mx-auto flex items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 py-3 text-sm font-medium text-ink shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-raised disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-brand-600" />
            Try it with sample sales data
          </button>

          <ol className="mt-12 grid gap-4 sm:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-white">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-mono text-xs text-ink-3">0{i + 1}</span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
