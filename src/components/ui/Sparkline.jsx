import { useId, useState } from "react";

// Stat-tile trend: recessive line in the de-emphasis ink, the current (last)
// point in the accent. Hovering anywhere snaps to the nearest point and shows
// its value; the hit area is the whole box, not the 2px line.
export default function Sparkline({
  values = [],
  width = 160,
  height = 40,
  accent = "var(--color-brand-600)",
  format = (v) => v,
  labels,
  className = "",
}) {
  const [hover, setHover] = useState(null);
  const gradientId = useId();
  if (values.length < 2) return null;

  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => pad + (i / (values.length - 1)) * (width - pad * 2);
  const y = (v) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const points = values.map((v, i) => [x(i), y(v)]);
  const line = points.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const area = `${line} L${x(values.length - 1)},${height} L${x(0)},${height} Z`;
  const last = points[points.length - 1];
  const active = hover ?? values.length - 1;

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - rect.left) / rect.width) * width;
    const i = Math.round(((rel - pad) / (width - pad * 2)) * (values.length - 1));
    setHover(Math.max(0, Math.min(values.length - 1, i)));
  };

  return (
    <div className={`relative ${className}`} style={{ width }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Trend over ${values.length} periods, latest ${format(values[values.length - 1])}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        className="block cursor-crosshair overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.14" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke="var(--color-ink-3)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {hover != null && (
          <line x1={points[hover][0]} x2={points[hover][0]} y1={0} y2={height} stroke="var(--color-line-strong)" strokeWidth="1" />
        )}
        <circle cx={points[active][0]} cy={points[active][1]} r="4" fill={accent} stroke="var(--color-surface)" strokeWidth="2" />
        {hover == null && <circle cx={last[0]} cy={last[1]} r="4" fill={accent} stroke="var(--color-surface)" strokeWidth="2" />}
      </svg>
      {hover != null && (
        <div
          className="pointer-events-none absolute -top-8 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 font-mono text-[11px] text-white shadow-raised"
          style={{ left: points[hover][0] }}
        >
          {labels?.[hover] ? <span className="mr-1.5 text-white/60">{labels[hover]}</span> : null}
          {format(values[hover])}
        </div>
      )}
    </div>
  );
}
