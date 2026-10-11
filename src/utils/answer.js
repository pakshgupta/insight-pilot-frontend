// Normalises the backend's answer payload (and our pinned copies of it) into
// one flat shape the UI renders from.

const KNOWN_CHARTS = new Set(["column", "bar", "line", "area", "pie", "spline"]);
const STAT_LABELS = ["Average", "Median", "Minimum", "Maximum", "Std deviation"];

const isNumeric = (v) => v !== null && v !== "" && Number.isFinite(Number(v));

function toTable(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return { columns: [], rows: [] };

  if (!Array.isArray(raw[0]) && typeof raw[0] === "object") {
    const columns = Object.keys(raw[0]);
    return { columns, rows: raw.map((r) => columns.map((c) => r[c])) };
  }

  const width = Math.max(...raw.map((r) => (Array.isArray(r) ? r.length : 1)));
  const columns =
    width === 2
      ? ["Category", "Value"]
      : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
  return {
    columns,
    rows: raw.map((r) => (Array.isArray(r) ? r : [r])),
  };
}

export function toAnswer(query, result) {
  const series = result?.chart?.config?.series;
  const declared = result?.chart?.type ?? result?.chartType ?? null;

  // Metric answers carry stats as one row: [[avg, median, min, max, std]]
  let metrics = null;
  if (declared === "metric") {
    const stats = series?.[0]?.data?.[0] ?? result?.data?.[0] ?? [];
    const values = (Array.isArray(stats) ? stats : [stats]).filter(isNumeric);
    metrics = values.map((value, i) => ({
      label:
        values.length === 5 ? STAT_LABELS[i] : values.length === 1 ? "Result" : `Value ${i + 1}`,
      value: Number(value),
    }));
  }

  const raw =
    series?.[0]?.data && series[0].data.length
      ? series[0].data
      : Array.isArray(result?.data)
        ? result.data
        : [];
  const { columns, rows } = declared === "metric" ? { columns: [], rows: [] } : toTable(raw);

  const plottable =
    rows.length > 0 &&
    columns.length >= 2 &&
    rows.every((r) => isNumeric(r[1]));

  const extraSeries =
    Array.isArray(series) && series.length > 1 && series.every((s) => Array.isArray(s?.data))
      ? series.map((s, i) => ({
          name: s.name ?? `Series ${i + 1}`,
          data: s.data.map(([label, value]) => [label, Number(value)]),
        }))
      : null;

  return {
    query,
    summary: result?.summary ?? null,
    sql: result?.sql ?? null,
    queryId: result?.queryId ?? result?.id ?? null,
    declaredType: declared,
    chartType: KNOWN_CHARTS.has(declared) ? declared : "column",
    metrics,
    columns,
    rows,
    plottable,
    extraSeries,
    rowCount: result?.rowCount ?? rows.length,
    executionTime: result?.executionTime ?? null,
    cached: !!result?.cached,
    executionFlow: Array.isArray(result?.executionFlow) ? result.executionFlow : [],
  };
}

export { isNumeric };
