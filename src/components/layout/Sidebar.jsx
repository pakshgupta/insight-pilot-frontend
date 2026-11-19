import {
  Command,
  Download,
  FileSpreadsheet,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useServerStatus } from "../../hooks/useServerStatus";
import { formatCompact, formatBytes, initials, prettifyName } from "../../utils/format";
import Logo from "../ui/Logo";

function ServerPill() {
  const { status, isWarming } = useServerStatus();
  const label = isWarming ? "Waking server…" : status === "ready" ? "API online" : "Connecting…";
  const dot = isWarming
    ? "bg-amber-400 animate-pulse"
    : status === "ready"
      ? "bg-emerald-400"
      : "bg-rail-muted";

  return (
    <div
      title={isWarming ? "Free hosting sleeps when idle — this takes up to a minute" : undefined}
      className="inline-flex items-center gap-2 rounded-full bg-rail-2 px-2.5 py-1 text-[11px] font-medium text-rail-text"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </div>
  );
}

function DatasetMenu({ onRename, onDownload, onDelete, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const onDown = (e) => !ref.current?.contains(e.target) && onClose();
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const item =
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition";
  return (
    <div
      ref={ref}
      role="menu"
      className="absolute right-2 top-11 z-50 w-44 animate-pop rounded-xl border border-rail-3 bg-rail-2 p-1 shadow-pop"
    >
      <button role="menuitem" onClick={onRename} className={`${item} text-rail-text hover:bg-rail-3 hover:text-white`}>
        <Pencil className="h-3.5 w-3.5" /> Rename
      </button>
      <button role="menuitem" onClick={onDownload} className={`${item} text-rail-text hover:bg-rail-3 hover:text-white`}>
        <Download className="h-3.5 w-3.5" /> Download CSV
      </button>
      <div className="my-1 h-px bg-rail-3" />
      <button role="menuitem" onClick={onDelete} className={`${item} text-rose-300 hover:bg-rose-500/15 hover:text-rose-200`}>
        <Trash2 className="h-3.5 w-3.5" /> Delete
      </button>
    </div>
  );
}

function RenameInput({ initial, onSubmit, onCancel }) {
  const [value, setValue] = useState(initial);
  const submit = () => {
    const v = value.trim();
    if (v && v !== initial) onSubmit(v);
    else onCancel();
  };
  return (
    <input
      autoFocus
      value={value}
      maxLength={120}
      onChange={(e) => setValue(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={submit}
      onKeyDown={(e) => {
        if (e.key === "Enter") submit();
        if (e.key === "Escape") onCancel();
      }}
      aria-label="Dataset name"
      className="w-full rounded-md border border-brand-400 bg-rail-2 px-2 py-1 text-[13.5px] font-medium text-white outline-none"
    />
  );
}

export default function Sidebar({
  datasets,
  loading,
  selectedId,
  onSelect,
  onUpload,
  uploading,
  user,
  onLogout,
  onOpenPalette,
  onRename,
  onDownload,
  onDelete,
  open,
  onClose,
}) {
  const fileRef = useRef(null);
  const [menuFor, setMenuFor] = useState(null);
  const [renaming, setRenaming] = useState(null);
  const displayName = user?.username || user?.email || "You";

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 animate-fade bg-ink/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-rail text-rail-text transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <Logo />
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-rail-muted hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2 px-3">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-brand-500 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {uploading ? "Uploading…" : "New dataset"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              onUpload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          <button
            onClick={onOpenPalette}
            className="flex w-full items-center gap-2 rounded-xl border border-rail-3 bg-rail-2/60 px-3 py-2 text-sm text-rail-muted transition hover:border-rail-muted/40 hover:text-rail-text"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="flex-1 text-left">Search or jump to…</span>
            <kbd className="inline-flex items-center gap-0.5 rounded bg-rail-3 px-1.5 py-0.5 font-mono text-[10px] text-rail-text">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>
        </div>

        <div className="mt-5 px-5 text-[11px] font-semibold uppercase tracking-wider text-rail-muted">
          Datasets {datasets.length > 0 && <span className="ml-1 text-rail-muted/70">{datasets.length}</span>}
        </div>

        <nav className="rail-scroll mt-2 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3" aria-label="Datasets">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-[52px] animate-pulse rounded-xl bg-rail-2" />
            ))}

          {!loading && datasets.length === 0 && (
            <p className="px-2 py-4 text-[13px] leading-relaxed text-rail-muted">
              Nothing here yet. Upload a CSV to create your first dataset.
            </p>
          )}

          {datasets.map((d) => {
            const active = d.id === selectedId;
            // While renaming, the row can't be a <button>: it holds an <input>.
            const Row = renaming === d.id ? "div" : "button";
            return (
              <div key={d.id} className="group relative">
                <Row
                  onClick={renaming === d.id ? undefined : () => onSelect(d.id)}
                  aria-current={active ? "true" : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 pr-9 text-left transition ${
                    active ? "bg-rail-3 text-white" : "hover:bg-rail-2 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute -left-3 top-3 bottom-3 w-[3px] rounded-r-full bg-brand-400" />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      active ? "bg-brand-600 text-white" : "bg-rail-2 text-rail-muted group-hover:text-rail-text"
                    }`}
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    {renaming === d.id ? (
                      <RenameInput
                        initial={d.name}
                        onCancel={() => setRenaming(null)}
                        onSubmit={(name) => {
                          setRenaming(null);
                          onRename?.(d, name);
                        }}
                      />
                    ) : (
                      <span className="block truncate text-[13.5px] font-medium">
                        {prettifyName(d.name)}
                      </span>
                    )}
                    <span className="block truncate text-[11.5px] text-rail-muted">
                      {formatCompact(d.rowCount)} rows
                      {d.columnCount ? ` · ${d.columnCount} cols` : ""} · {formatBytes(d.fileSize)}
                    </span>
                  </span>
                </Row>
                {renaming !== d.id && (
                  <button
                    onClick={() => setMenuFor((m) => (m === d.id ? null : d.id))}
                    aria-label={`Options for ${prettifyName(d.name)}`}
                    aria-haspopup="menu"
                    aria-expanded={menuFor === d.id}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-rail-muted transition hover:bg-rail-2 hover:text-white focus:opacity-100 ${
                      menuFor === d.id ? "opacity-100" : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                    }`}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                )}
                {menuFor === d.id && (
                  <DatasetMenu
                    onClose={() => setMenuFor(null)}
                    onRename={() => {
                      setMenuFor(null);
                      setRenaming(d.id);
                    }}
                    onDownload={() => {
                      setMenuFor(null);
                      onDownload?.(d);
                    }}
                    onDelete={() => {
                      setMenuFor(null);
                      onDelete?.(d);
                    }}
                  />
                )}
              </div>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-rail-3 p-3">
          <div className="px-2">
            <ServerPill />
          </div>
          <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-700 text-[12px] font-semibold text-white">
              {initials(displayName)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-white">{displayName}</p>
              <p className="truncate text-[11px] text-rail-muted">
                {user?.isDemo ? "Demo workspace" : user?.email}
              </p>
            </div>
            <button
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-rail-muted transition hover:bg-rail-3 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
