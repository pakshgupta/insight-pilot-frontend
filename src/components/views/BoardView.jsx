import { Bookmark, MessageSquare, Printer, Trash2 } from "lucide-react";
import { useToast } from "../../contexts/ToastContext";
import AnswerCard from "../answer/AnswerCard";
import ReportHeader from "../ui/ReportHeader";

export default function BoardView({ dataset, pinned, onExplain, onGoAsk }) {
  const toast = useToast();
  const { pins } = pinned;

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        {pins.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-2xl border border-dashed border-line-strong bg-surface p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Bookmark className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-ink">
              Your board is empty
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              Pin the answers you want to keep. They&apos;ll live here as a
              personal dashboard for this dataset, saved in your browser.
            </p>
            <button
              onClick={onGoAsk}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700"
            >
              <MessageSquare className="h-4 w-4" /> Ask a question
            </button>
          </div>
        ) : (
          <>
            <ReportHeader title="Board" dataset={dataset} />
            <div className="no-print mb-5 flex items-center justify-between">
              <p className="text-sm text-ink-2">
                <span className="font-semibold text-ink">{pins.length}</span>{" "}
                pinned {pins.length === 1 ? "answer" : "answers"}
              </p>
              <div className="flex items-center gap-1">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 shadow-card transition hover:border-line-strong hover:text-ink"
              >
                <Printer className="h-3.5 w-3.5" /> Export report
              </button>
              <button
                onClick={() => {
                  pinned.clear();
                  toast.info("Board cleared");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-3 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear board
              </button>
              </div>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              {pins.map((pin) => {
                const answer = { ...pin, executionFlow: [] };
                return (
                  <AnswerCard
                    key={pin.id}
                    answer={answer}
                    variant="board"
                    pinned
                    onTogglePin={() => pinned.unpin(pin.query)}
                    onExplain={() => onExplain(answer)}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
