export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0E7C66" />
      <path
        d="M7.5 21.5l5.2-6.2 4.1 3.2 7.2-9.1"
        stroke="#fff"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.4" cy="9.2" r="2.3" fill="#F5C76B" />
    </svg>
  );
}

export default function Logo({ tone = "dark", className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span
        className={`text-[15px] font-semibold tracking-tight ${
          tone === "dark" ? "text-white" : "text-ink"
        }`}
      >
        InsightPilot
      </span>
    </div>
  );
}
