import { BarChart3, Check, ShieldCheck, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";

const POINTS = [
  { icon: Zap, text: "Answers in seconds, not analyst tickets" },
  { icon: BarChart3, text: "Charts, tables and the SQL behind every result" },
  { icon: ShieldCheck, text: "Your data stays in your private workspace" },
];

function PreviewCard() {
  const bars = [46, 62, 38, 80, 58, 92, 70];
  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-pop backdrop-blur">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-[13px] text-ink">
        Which region drove the most revenue last quarter?
      </div>
      <div className="mt-4 rounded-xl bg-white p-4 text-ink">
        <p className="text-[13px] leading-relaxed">
          <span className="font-semibold">West</span> led with{" "}
          <span className="font-mono font-semibold">$412K</span>, 28% above the
          next region.
        </p>
        <div className="mt-4 flex h-24 items-end gap-2">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${i === 5 ? "bg-brand-600" : "bg-brand-100"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-3">
          <Check className="h-3 w-3 text-brand-600" /> Verified against your
          data · 0.8s
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-dvh bg-paper">
      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden bg-rail p-10 text-rail-text lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />

        <Link to="/" className="relative w-fit">
          <Logo />
        </Link>

        <div className="relative">
          <h2 className="max-w-md text-[34px] font-semibold leading-[1.15] tracking-tight text-white">
            Ask your data anything.
            <br />
            <span className="text-brand-400">Skip the analyst queue.</span>
          </h2>
          <ul className="mt-6 space-y-3">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[14px]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-brand-400">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <PreviewCard />
          </div>
        </div>

        <p className="relative text-xs text-rail-muted">
          © {new Date().getFullYear()} InsightPilot
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[400px] animate-rise">
          <Link to="/" className="mb-8 block w-fit lg:hidden">
            <Logo tone="light" />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-2">{subtitle}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-2">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
