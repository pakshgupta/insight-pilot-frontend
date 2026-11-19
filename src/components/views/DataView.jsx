import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import api from "../../services/api";
import { formatNumber, prettifyName } from "../../utils/format";

const PAGE_SIZES = [25, 50, 100];

const renderCell = (value, type) => {
  if (value == null) return <span className="text-ink-3">—</span>;
  if (type === "DATE") {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d.toISOString().split("T")[0];
  }
  if (type === "NUMBER") return formatNumber(value);
  return String(value);
};

export default function DataView({ dataset }) {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [sort, setSort] = useState({ key: null, dir: "asc" });
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [exporting, setExporting] = useState(false);

  // Debounce the search box so we don't query on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .getDatasetRows(dataset.id, { page, pageSize, sort: sort.key, dir: sort.dir, q: query })
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, error: err.message, loading: false })));
    return () => {
      cancelled = true;
    };
  }, [dataset.id, page, pageSize, sort, query]);

  const { data, error, loading } = state;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1;
  const from = data && data.total ? (page - 1) * pageSize + 1 : 0;
  const to = data ? Math.min(page * pageSize, data.total) : 0;

  const toggleSort = (key) => {
    setPage(1);
    setSort((s) =>
      s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : { key: null, dir: "asc" },
    );
  };

  const exportAll = async () => {
    setExporting(true);
    try {
      await api.downloadDataset(dataset.id, `${prettifyName(dataset.name).replace(/\s+/g, "_")}.csv`);
      toast.success("Download started");
    } catch (err) {
      toast.error(err.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
            <label className="relative min-w-0 flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search every column…"
                aria-label="Search rows"
                className="w-full rounded-lg border border-line bg-sunken py-1.5 pl-8 pr-3 text-sm outline-none transition placeholder:text-ink-3 focus:border-brand-500 focus:bg-surface"
              />
            </label>
            <p className="text-sm text-ink-3" aria-live="polite">
              {data ? (
                <>
                  <span className="font-semibold text-ink">{formatNumber(data.total)}</span>{" "}
                  {query ? "matching rows" : "rows"} · {data.columns.length} columns
                </>
              ) : (
                "Loading…"
              )}
            </p>
            {loading && data && <Loader2 className="h-4 w-4 animate-spin text-ink-3" />}
            <button
              onClick={exportAll}
              disabled={exporting}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 transition hover:border-line-strong hover:text-ink disabled:opacity-50"
            >
              {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Export CSV
            </button>
          </div>

          {error && <div className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}

          {!data && !error && (
            <div className="space-y-2 p-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="skeleton h-8 rounded-lg" />
              ))}
            </div>
          )}

          {data && (
            <div className={`thin-scroll max-h-[calc(100vh-300px)] overflow-auto transition-opacity ${loading ? "opacity-60" : ""}`}>
              <table className="min-w-full border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {data.columns.map((col, i) => {
                      const active = sort.key === col.key;
                      const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
                      return (
                        <th
                          key={col.key}
                          aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                          className={`sticky top-0 z-10 whitespace-nowrap border-b border-line bg-sunken p-0 text-left ${i === 0 ? "left-0 z-20" : ""}`}
                        >
                          <button
                            onClick={() => toggleSort(col.key)}
                            className={`group flex w-full items-center gap-1.5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition hover:text-ink ${
                              active ? "text-ink" : "text-ink-3"
                            } ${col.type === "NUMBER" ? "justify-end" : ""}`}
                          >
                            {col.name}
                            <Icon className={`h-3 w-3 ${active ? "text-brand-600" : "opacity-0 group-hover:opacity-60"}`} />
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, r) => (
                    <tr key={r} className="group">
                      {data.columns.map((col, i) => (
                        <td
                          key={col.key}
                          className={`max-w-xs truncate whitespace-nowrap border-b border-line/70 px-4 py-2 transition-colors group-hover:bg-brand-50/60 ${
                            i === 0
                              ? "sticky left-0 bg-surface font-medium text-ink group-hover:bg-brand-50"
                              : col.type === "NUMBER"
                                ? "text-right font-mono text-[13px] tabular-nums text-ink"
                                : "text-ink-2"
                          }`}
                        >
                          {renderCell(row[col.key], col.type)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.rows.length === 0 && (
                <p className="p-8 text-center text-sm text-ink-3">
                  {query ? `No rows match “${query}”.` : "This dataset has no rows."}
                </p>
              )}
            </div>
          )}

          {data && data.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs text-ink-3">
              <label className="flex items-center gap-2">
                Rows per page
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="rounded-md border border-line bg-surface px-1.5 py-1 text-ink-2 outline-none focus:border-brand-500"
                >
                  {PAGE_SIZES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-center gap-3">
                <span className="tabular-nums">
                  {formatNumber(from)}–{formatNumber(to)} of {formatNumber(data.total)}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    aria-label="Previous page"
                    className="rounded-md border border-line p-1 text-ink-2 transition hover:bg-sunken disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    aria-label="Next page"
                    className="rounded-md border border-line p-1 text-ink-2 transition hover:bg-sunken disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
