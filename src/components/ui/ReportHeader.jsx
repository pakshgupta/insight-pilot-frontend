import { formatNumber, prettifyName } from "../../utils/format";
import Logo from "./Logo";

// Only visible when printing / saving as PDF: gives the exported report a
// title block so it stands on its own outside the app.
export default function ReportHeader({ title, dataset }) {
  return (
    <header className="print-only mb-6 border-b border-line pb-4">
      <Logo tone="light" />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
        {prettifyName(dataset?.name)} — {title}
      </h1>
      <p className="mt-1 text-sm text-ink-3">
        {dataset?.rowCount != null && `${formatNumber(dataset.rowCount)} rows · `}
        Generated {new Date().toLocaleDateString(undefined, { dateStyle: "long" })}
      </p>
    </header>
  );
}
