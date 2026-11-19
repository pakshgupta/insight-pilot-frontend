import {
  Bookmark,
  Database,
  Download,
  ScanSearch,
  Trash2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Sparkles,
  Table2,
  Upload,
  WifiOff,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuthContext } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useDatasets } from "../hooks/useDatasets";
import { forgetDataset } from "../hooks/useFindings";
import { usePinned } from "../hooks/usePinned";
import api from "../services/api";
import { formatBytes, formatNumber, formatRelative, prettifyName } from "../utils/format";
import { createSampleSalesFile } from "../utils/sampleData";
import ExplainDrawer from "./answer/ExplainDrawer";
import CommandPalette from "./layout/CommandPalette";
import Sidebar from "./layout/Sidebar";
import AskView from "./views/AskView";
import BoardView from "./views/BoardView";
import DataView from "./views/DataView";
import EmptyWorkspace from "./views/EmptyWorkspace";
import OverviewView from "./views/OverviewView";
import ProfileView from "./views/ProfileView";
import UploadProgress from "./views/UploadProgress";
import ConfirmDialog from "./ui/ConfirmDialog";

const LAST_DATASET_KEY = "insightpilot_last_dataset";

const readLastDataset = () => {
  try {
    return localStorage.getItem(LAST_DATASET_KEY);
  } catch {
    return null;
  }
};

const Dashboard = () => {
  const toast = useToast();
  const { user, logout } = useAuthContext();
  const { datasets, loading, error, uploadDataset, refreshDatasets, renameDataset, deleteDataset } =
    useDatasets();

  const [selectedId, setSelectedId] = useState(readLastDataset);
  const [view, setView] = useState("overview");
  const [pendingQuestion, setPendingQuestion] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [uploading, setUploading] = useState(null); // { name }
  const [dragging, setDragging] = useState(false);
  const [explaining, setExplaining] = useState(null);

  // Derived: fall back to the newest dataset when nothing valid is selected.
  const selected = datasets.find((d) => d.id === selectedId) ?? datasets[0] ?? null;
  const pinned = usePinned(selected?.id ?? null);

  const selectDataset = useCallback((id) => {
    setSelectedId(id);
    setSidebarOpen(false);
    try {
      localStorage.setItem(LAST_DATASET_KEY, String(id));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const handleUpload = useCallback(
    async (file) => {
      if (!file) return;
      if (!/\.csv$/i.test(file.name)) {
        toast.error("Only .csv files are supported for now.");
        return;
      }
      if (file.size === 0) {
        toast.error("That file is empty.");
        return;
      }
      setUploading({ name: file.name });
      setSidebarOpen(false);
      try {
        const res = await uploadDataset(file);
        selectDataset(res.datasetId);
        setView("overview");
        toast.success(`${prettifyName(file.name)} is ready`);
      } catch (err) {
        toast.error(err.message || "Upload failed. Please try again.");
      } finally {
        setUploading(null);
      }
    },
    [uploadDataset, selectDataset, toast],
  );

  // "Dig deeper" from Overview / Profile: switch to Ask and run the question.
  const askAbout = useCallback((question) => {
    setPendingQuestion(question);
    setView("ask");
  }, []);
  const clearPending = useCallback(() => setPendingQuestion(null), []);

  const handleRename = useCallback(
    async (dataset, name) => {
      try {
        await renameDataset(dataset.id, name);
        toast.success("Dataset renamed");
      } catch (err) {
        toast.error(err.message || "Couldn't rename the dataset");
      }
    },
    [renameDataset, toast],
  );

  const handleDownload = useCallback(
    async (dataset) => {
      try {
        await api.downloadDataset(dataset.id, `${prettifyName(dataset.name).replace(/\s+/g, "_")}.csv`);
      } catch (err) {
        toast.error(err.message || "Download failed");
      }
    },
    [toast],
  );

  const handleDelete = useCallback(
    async (dataset) => {
      await deleteDataset(dataset.id);
      forgetDataset(dataset.id);
      try {
        localStorage.removeItem(`insightpilot_pins_${dataset.id}`);
      } catch {
        /* storage unavailable */
      }
      toast.success(`${prettifyName(dataset.name)} deleted`);
    },
    [deleteDataset, toast],
  );

  const loadSample = useCallback(
    () => handleUpload(createSampleSalesFile()),
    [handleUpload],
  );

  // Page-wide drag & drop for CSV files.
  const uploadRef = useRef(handleUpload);
  useEffect(() => {
    uploadRef.current = handleUpload;
  }, [handleUpload]);

  useEffect(() => {
    let depth = 0;
    const hasFiles = (e) => e.dataTransfer?.types?.includes("Files");
    const onEnter = (e) => {
      if (!hasFiles(e)) return;
      depth++;
      setDragging(true);
    };
    const onLeave = (e) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const onOver = (e) => hasFiles(e) && e.preventDefault();
    const onDrop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      uploadRef.current(e.dataTransfer.files[0]);
    };
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("dragover", onOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  // Keyboard: ⌘/Ctrl+K opens search; "/" jumps to the question box.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
      if (e.key === "/" && !typing && selected) {
        e.preventDefault();
        setView("ask");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  // Keep the free-tier backend (and the session) warm while the app is open.
  useEffect(() => {
    const id = setInterval(() => api.keepAlive(), 4 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  const paletteItems = useMemo(() => {
    const items = [];
    if (selected) {
      [
        ["ask", "Ask a question", MessageSquare],
        ["overview", "Overview & key findings", LayoutDashboard],
        ["profile", "Column profile & data health", ScanSearch],
        ["board", "Board", Bookmark],
        ["data", "Data preview", Table2],
      ].forEach(([id, label, icon]) =>
        items.push({
          id: `view-${id}`,
          group: "Go to",
          label,
          hint: prettifyName(selected.name),
          icon,
          run: () => setView(id),
        }),
      );
    }
    if (selected) {
      items.push(
        {
          id: "act-download",
          group: "Actions",
          label: "Download dataset as CSV",
          hint: prettifyName(selected.name),
          icon: Download,
          run: () => handleDownload(selected),
        },
        {
          id: "act-delete",
          group: "Actions",
          label: "Delete dataset…",
          hint: prettifyName(selected.name),
          icon: Trash2,
          run: () => setConfirmDelete(selected),
        },
      );
    }
    datasets.forEach((d) =>
      items.push({
        id: `ds-${d.id}`,
        group: "Datasets",
        label: prettifyName(d.name),
        hint: `${formatNumber(d.rowCount)} rows`,
        icon: Database,
        run: () => selectDataset(d.id),
      }),
    );
    items.push(
      { id: "act-sample", group: "Actions", label: "Load sample sales data", icon: Sparkles, run: loadSample },
      {
        id: "act-upload",
        group: "Actions",
        label: "Upload a CSV…",
        icon: Upload,
        run: () => {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = ".csv,text/csv";
          input.onchange = () => handleUpload(input.files?.[0]);
          input.click();
        },
      },
      { id: "act-logout", group: "Actions", label: "Sign out", icon: LogOut, run: logout },
    );
    return items;
  }, [selected, datasets, selectDataset, loadSample, handleUpload, handleDownload, logout]);

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "ask", label: "Ask", icon: MessageSquare },
    { id: "profile", label: "Profile", icon: ScanSearch },
    { id: "board", label: "Board", icon: Bookmark, count: pinned.pins.length },
    { id: "data", label: "Data", icon: Table2 },
  ];

  const renderContent = () => {
    if (uploading) return <UploadProgress fileName={uploading.name} />;

    if (loading) {
      return (
        <div className="mx-auto max-w-3xl space-y-4 px-6 py-10">
          <div className="skeleton h-8 w-2/3 rounded-lg" />
          <div className="skeleton h-4 w-1/2 rounded-lg" />
          <div className="grid gap-3 pt-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-[74px] rounded-xl" />
            ))}
          </div>
        </div>
      );
    }

    if (error && datasets.length === 0) {
      return (
        <div className="flex h-full items-center justify-center px-4">
          <div className="max-w-sm text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <WifiOff className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-ink">
              Can&apos;t reach the server
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              It may still be waking up from sleep. Give it a few seconds and try again.
            </p>
            <button
              onClick={refreshDatasets}
              className="mt-5 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ink-2"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    if (!selected) {
      return <EmptyWorkspace onUpload={handleUpload} onSample={loadSample} uploading={!!uploading} />;
    }

    switch (view) {
      case "overview":
        return <OverviewView key={selected.id} dataset={selected} onAsk={askAbout} />;
      case "profile":
        return <ProfileView key={selected.id} dataset={selected} onAsk={askAbout} />;
      case "board":
        return (
          <BoardView
            key={selected.id}
            dataset={selected}
            pinned={pinned}
            onExplain={setExplaining}
            onGoAsk={() => setView("ask")}
          />
        );
      case "data":
        return <DataView key={selected.id} dataset={selected} />;
      default:
        return (
          <AskView
            key={selected.id}
            dataset={selected}
            pinned={pinned}
            onExplain={setExplaining}
            seedQuestion={pendingQuestion}
            onSeedConsumed={clearPending}
          />
        );
    }
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-paper">
      <Sidebar
        datasets={datasets}
        loading={loading}
        selectedId={selected?.id}
        onSelect={selectDataset}
        onRename={handleRename}
        onDownload={handleDownload}
        onDelete={setConfirmDelete}
        onUpload={handleUpload}
        uploading={!!uploading}
        user={user}
        onLogout={logout}
        onOpenPalette={() => setPaletteOpen(true)}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {user?.isDemo && (
          <div className="flex items-center justify-center gap-2 bg-brand-900 px-4 py-1.5 text-xs text-brand-100">
            <Sparkles className="h-3 w-3" />
            You&apos;re in the demo workspace — AI usage is limited. Sign up to
            analyze your own data without limits.
          </div>
        )}

        <header className="no-print border-b border-line bg-surface/85 px-4 pt-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="-ml-1 rounded-lg p-2 text-ink-2 transition hover:bg-sunken lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-[17px] font-semibold tracking-tight text-ink">
                {selected ? prettifyName(selected.name) : "Workspace"}
              </h1>
              {selected && (
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-3">
                  <span>{formatNumber(selected.rowCount)} rows</span>
                  {selected.columnCount > 0 && <span>{selected.columnCount} columns</span>}
                  <span>{formatBytes(selected.fileSize)}</span>
                  {selected.createdAt && <span>Added {formatRelative(selected.createdAt)}</span>}
                </p>
              )}
            </div>

            <button
              onClick={() => setPaletteOpen(true)}
              className="hidden items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink-3 shadow-card transition hover:border-line-strong hover:text-ink sm:flex"
            >
              <Search className="h-3.5 w-3.5" /> Search
              <kbd className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
            </button>
          </div>

          <nav className="-mb-px mt-3 flex gap-1" aria-label="Workspace views">
            {tabs.map(({ id, label, icon: Icon, count }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  onClick={() => setView(id)}
                  disabled={!selected}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 border-b-2 px-3 pb-2.5 pt-1.5 text-sm font-medium transition disabled:opacity-40 ${
                    active
                      ? "border-brand-600 text-ink"
                      : "border-transparent text-ink-3 hover:text-ink"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-brand-600" : ""}`} />
                  {label}
                  {count > 0 && (
                    <span className="rounded-full bg-brand-50 px-1.5 py-px font-mono text-[10px] font-semibold text-brand-700">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>

        <div className="relative min-h-0 flex-1">{renderContent()}</div>
      </main>

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-[70] flex animate-fade items-center justify-center bg-brand-900/70 p-6 backdrop-blur-sm">
          <div className="rounded-3xl border-2 border-dashed border-brand-200 bg-brand-900/60 px-14 py-12 text-center text-white">
            <Upload className="mx-auto h-9 w-9" />
            <p className="mt-3 text-lg font-semibold">Drop your CSV to analyze it</p>
            <p className="mt-1 text-sm text-brand-100">We&apos;ll profile it and build insights automatically</p>
          </div>
        </div>
      )}

      {paletteOpen && (
        <CommandPalette items={paletteItems} onClose={() => setPaletteOpen(false)} />
      )}

      <ExplainDrawer answer={explaining} onClose={() => setExplaining(null)} />

      {confirmDelete && (
        <ConfirmDialog
          title={`Delete ${prettifyName(confirmDelete.name)}?`}
          body={
            <>
              This permanently removes the data, its insights, question history and
              pinned answers. This can&apos;t be undone.
            </>
          }
          confirmLabel="Delete dataset"
          confirmText="delete"
          onConfirm={() => handleDelete(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
