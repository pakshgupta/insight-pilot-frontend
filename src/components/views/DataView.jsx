import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import { isNumeric } from "../../utils/answer";
import { formatNumber } from "../../utils/format";

export default function DataView({ dataset }) {
  const [state, setState] = useState({ id: null, data: null, error: null });
  const [filter, setFilter] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .getDatasetPreview(dataset.id)
      .then((data) => !cancelled && setState({ id: dataset.id, data, error: null }))
      .catch((err) => !cancelled && setState({ id: dataset.id, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [dataset.id]);

  const ready = state.id === dataset.id;
  const data = ready ? state.data : null;

  const rows = useMemo(() => {
    if (!data) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return data.rows;
    return data.rows.filter((r) =>
      data.columns.some((c) => String(r[c] ?? "").toLowerCase().includes(q)),
    );
  }, [data, filter]);

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        {!ready && (
          <div className="space-y-2 rounded-2xl border border-line bg-surface p-4 shadow-card">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton h-9 rounded-lg" />
            ))}
          </div>
        )}

        {ready && state.error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {state.error}
          </div>
        )}

        {data && data.rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-10 text-center text-sm text-ink-3">
            This dataset has no rows.
          </div>
        )}

        {data && data.rows.length > 0 && (
          <div className="animate-rise overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <p className="text-sm text-ink-2">
                <span className="font-semibold text-ink">{data.columns.length}</span>{" "}
                columns · first{" "}
                <span className="font-semibold text-ink">{data.rows.length}</span> of{" "}
                {formatNumber(dataset.rowCount)} rows
              </p>
              <label className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
                <input
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter rows…"
                  className="w-52 rounded-lg border border-line bg-sunken py-1.5 pl-8 pr-3 text-sm outline-none transition placeholder:text-ink-3 focus:border-brand-500 focus:bg-surface"
                />
              </label>
            </div>

            <div className="thin-scroll max-h-[calc(100vh-290px)] overflow-auto">
              <table className="min-w-full border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {data.columns.map((col, i) => (
                      <th
                        key={col}
                        className={`sticky top-0 z-10 whitespace-nowrap border-b border-line bg-sunken px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-3 ${
                          i === 0 ? "left-0 z-20" : ""
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, r) => (
                    <tr key={r} className="group">
                      {data.columns.map((col, i) => {
                        const v = row[col];
                        const num = v != null && isNumeric(v) && typeof v !== "boolean";
                        return (
                          <td
                            key={col}
                            className={`max-w-xs truncate whitespace-nowrap border-b border-line/70 px-4 py-2 transition-colors group-hover:bg-brand-50/60 ${
                              i === 0
                                ? "sticky left-0 bg-surface font-medium text-ink group-hover:bg-brand-50"
                                : num
                                  ? "font-mono text-[13px] tabular-nums text-ink"
                                  : "text-ink-2"
                            }`}
                          >
                            {v == null ? (
                              <span className="text-ink-3">null</span>
                            ) : (
                              String(v)
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length === 0 && (
                <p className="p-8 text-center text-sm text-ink-3">
                  No rows match “{filter}”.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
