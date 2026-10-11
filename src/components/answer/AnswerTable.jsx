import { isNumeric } from "../../utils/answer";
import { formatNumber } from "../../utils/format";

const MAX_ROWS = 100;

export default function AnswerTable({ columns, rows }) {
  const shown = rows.slice(0, MAX_ROWS);
  const numericCol = columns.map((_, c) =>
    rows.slice(0, 20).every((r) => r[c] == null || isNumeric(r[c])),
  );

  return (
    <div>
      <div className="thin-scroll max-h-[340px] overflow-auto rounded-xl border border-line">
        <table className="min-w-full border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              {columns.map((col, c) => (
                <th
                  key={col}
                  className={`sticky top-0 border-b border-line bg-sunken px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3 ${
                    numericCol[c] ? "text-right" : "text-left"
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={i} className="group">
                {columns.map((col, c) => (
                  <td
                    key={col}
                    className={`border-b border-line/70 px-4 py-2 transition-colors group-hover:bg-brand-50/60 group-last:border-b-0 ${
                      numericCol[c]
                        ? "text-right font-mono text-[13px] tabular-nums text-ink"
                        : "text-ink-2"
                    }`}
                  >
                    {row[c] == null ? (
                      <span className="text-ink-3">—</span>
                    ) : numericCol[c] ? (
                      formatNumber(row[c])
                    ) : (
                      String(row[c])
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > MAX_ROWS && (
        <p className="mt-2 text-xs text-ink-3">
          Showing first {MAX_ROWS} of {formatNumber(rows.length)} rows. Export
          CSV for everything.
        </p>
      )}
    </div>
  );
}
