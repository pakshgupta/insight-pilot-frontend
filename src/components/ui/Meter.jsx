// A single ratio against its whole. The unfilled track is a lighter step of
// the same ramp as the fill, so the state reads across the whole bar.
const RAMPS = {
  brand: ["bg-brand-100", "bg-brand-600"],
  warning: ["bg-amber-100", "bg-amber-500"],
  danger: ["bg-rose-100", "bg-rose-500"],
  neutral: ["bg-line", "bg-ink-3"],
};

export default function Meter({ value = 0, tone = "brand", size = "sm", label }) {
  const [track, fill] = RAMPS[tone] ?? RAMPS.brand;
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full ${track} ${size === "lg" ? "h-2" : "h-1.5"}`}
    >
      <div className={`h-full rounded-full ${fill} transition-[width] duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}
