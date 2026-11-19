const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

export const formatCompact = (n) =>
  Number.isFinite(Number(n)) ? compact.format(Number(n)) : "—";

export const formatNumber = (n) =>
  Number.isFinite(Number(n)) ? full.format(Number(n)) : String(n ?? "—");

export const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const v = bytes / Math.pow(1024, i);
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
};

export const formatDuration = (ms) => {
  if (ms == null || Number.isNaN(Number(ms))) return null;
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
};

export const formatRelative = (iso) => {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
};

// "sales_data_2024.csv" -> "Sales data 2024"
export const prettifyName = (name = "") => {
  const base = name.replace(/\.csv$/i, "").replace(/[_-]+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Untitled";
};

export const initials = (name = "") =>
  name
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "U";

// Meter tone for a 0–1 completeness ratio.
export const toneForCompleteness = (ratio) =>
  ratio >= 0.95 ? "brand" : ratio >= 0.8 ? "warning" : "danger";
