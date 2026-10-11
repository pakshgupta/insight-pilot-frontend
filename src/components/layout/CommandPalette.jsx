import { CornerDownLeft, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

// items: [{ id, label, hint?, group, icon, run }]
export default function CommandPalette({ items, onClose }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(q))
      : items;
  }, [items, query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);

  const run = (item) => {
    onClose();
    item?.run();
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[index]);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]">
      <div className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={onKeyDown}
        className="relative w-full max-w-xl animate-pop overflow-hidden rounded-2xl border border-line bg-surface shadow-pop"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 text-ink-3" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            placeholder="Search datasets, views and actions…"
            className="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
          />
          <kbd className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[10px] text-ink-3">esc</kbd>
        </div>

        <div ref={listRef} className="thin-scroll max-h-[340px] overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-ink-3">
              Nothing matches “{query}”.
            </p>
          )}
          {results.map((item, i) => {
            const showGroup = i === 0 || results[i - 1].group !== item.group;
            const Icon = item.icon;
            return (
              <div key={item.id}>
                {showGroup && (
                  <p className="px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
                    {item.group}
                  </p>
                )}
                <button
                  data-index={i}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    i === index ? "bg-brand-50 text-brand-900" : "text-ink-2"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${i === index ? "text-brand-600" : "text-ink-3"}`} />
                  <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                  {item.hint && <span className="truncate text-xs text-ink-3">{item.hint}</span>}
                  {i === index && <CornerDownLeft className="h-3.5 w-3.5 text-brand-600" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
