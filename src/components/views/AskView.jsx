import {
  AlertTriangle,
  ArrowUp,
  Clock,
  CornerDownLeft,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { useChat } from "../../hooks/useChats";
import api from "../../services/api";
import { toAnswer } from "../../utils/answer";
import { prettifyName } from "../../utils/format";
import AnswerCard from "../answer/AnswerCard";
import ThinkingIndicator from "../answer/ThinkingIndicator";
import { LogoMark } from "../ui/Logo";

const FALLBACK_PROMPTS = [
  { category: "Overview", query: "Give me a summary of this dataset" },
  { category: "Overview", query: "How many rows are in this dataset?" },
  { category: "Quality", query: "Which columns have missing values?" },
];

const friendlyError = (message = "") =>
  /failed to process|failed to fetch|network/i.test(message)
    ? "I couldn't analyze that one. Try rephrasing it, or ask for something simpler like a total or a top 10."
    : message || "Something went wrong. Please try again.";

export default function AskView({ dataset, pinned, onExplain, seedQuestion, onSeedConsumed }) {
  const toast = useToast();
  const { askQuery, suggestions, chatHistory, loadingSuggestions } = useChat(
    dataset.id,
  );
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  const endRef = useRef(null);

  const busy = turns.some((t) => t.status === "pending");

  const prompts = useMemo(() => {
    const flat = suggestions.flatMap((s) =>
      s.queries.map((query) => ({ category: s.category, query })),
    );
    return flat.length ? flat : FALLBACK_PROMPTS;
  }, [suggestions]);

  const askedSet = useMemo(
    () => new Set(turns.map((t) => t.query.toLowerCase())),
    [turns],
  );
  const followUps = prompts.filter((p) => !askedSet.has(p.query.toLowerCase())).slice(0, 3);
  const recent = chatHistory.slice(0, 4);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length, busy]);

  // Auto-grow the composer up to ~6 lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [draft]);

  const ask = async (text) => {
    const query = text.trim();
    if (!query || busy) return;
    const id = crypto.randomUUID();
    setDraft("");
    setTurns((prev) => [
      ...prev,
      { id, query, status: "pending", startedAt: Date.now() },
    ]);
    try {
      const result = await askQuery(query);
      if (!result || result.success === false) {
        throw new Error(result?.error || "I couldn't answer that one.");
      }
      const answer = toAnswer(query, result);
      setTurns((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: "done", answer } : t)),
      );
    } catch (err) {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status: "error", error: friendlyError(err.message) }
            : t,
        ),
      );
    }
  };

  // A question handed over from Overview / Profile ("Dig deeper") runs once.
  const askRef = useRef(ask);
  useEffect(() => {
    askRef.current = ask;
  });
  const seededRef = useRef(null);
  useEffect(() => {
    if (!seedQuestion || seededRef.current === seedQuestion) return;
    seededRef.current = seedQuestion;
    askRef.current(seedQuestion);
    onSeedConsumed?.();
  }, [seedQuestion, onSeedConsumed]);

  const retry = (turn) => {
    setTurns((prev) => prev.filter((t) => t.id !== turn.id));
    ask(turn.query);
  };

  const togglePin = (answer) => {
    if (pinned.isPinned(answer.query)) {
      pinned.unpin(answer.query);
      toast.info("Removed from your board");
    } else {
      pinned.pin({
        query: answer.query,
        summary: answer.summary,
        sql: answer.sql,
        declaredType: answer.declaredType,
        chartType: answer.chartType,
        metrics: answer.metrics,
        columns: answer.columns,
        rows: answer.rows.slice(0, 200),
        plottable: answer.plottable,
        extraSeries: answer.extraSeries,
        rowCount: answer.rowCount,
        executionTime: answer.executionTime,
        cached: answer.cached,
      });
      toast.success("Pinned to your board");
    }
  };

  const rate = async (answer, rating) => {
    if (answer.queryId) {
      try {
        await api.submitFeedback(answer.queryId, rating, null);
      } catch {
        toast.error("Couldn't save your feedback");
        return;
      }
    }
    toast.success(rating >= 4 ? "Glad that helped" : "Thanks — we'll use this to improve");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(draft);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="thin-scroll flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
          {turns.length === 0 ? (
            <div className="stagger">
              <div className="mb-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700">
                  <Sparkles className="h-3 w-3" /> Ask in plain English
                </span>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                  What do you want to know about{" "}
                  <span className="text-brand-700">{prettifyName(dataset.name)}</span>?
                </h2>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink-2">
                  I&apos;ll write the query, run it on your data and show you the
                  result with the SQL behind it — no analyst needed.
                </p>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
                  Try asking
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {loadingSuggestions
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="skeleton h-[74px] rounded-xl" />
                      ))
                    : prompts.slice(0, 6).map((p) => (
                        <button
                          key={p.query}
                          onClick={() => ask(p.query)}
                          className="group rounded-xl border border-line bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-raised"
                        >
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
                            {p.category}
                          </span>
                          <span className="mt-1 block text-sm font-medium leading-snug text-ink">
                            {p.query}
                          </span>
                        </button>
                      ))}
                </div>
              </div>

              {recent.length > 0 && (
                <div className="mt-8">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
                    Recent questions
                  </p>
                  <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                    {recent.map((h) => (
                      <li key={h.id}>
                        <button
                          onClick={() => ask(h.query)}
                          className="group flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-ink-2 transition hover:bg-sunken hover:text-ink"
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0 text-ink-3" />
                          <span className="min-w-0 flex-1 truncate">{h.query}</span>
                          <span className="text-xs text-ink-3 opacity-0 transition group-hover:opacity-100">
                            Ask again
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              {turns.map((t) => (
                <div key={t.id} className="space-y-4">
                  <div className="flex justify-end">
                    <div className="max-w-[88%] animate-pop rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm leading-relaxed text-white">
                      {t.query}
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <LogoMark className="mt-1 h-7 w-7 shrink-0" />
                    <div className="min-w-0 flex-1">
                      {t.status === "pending" && (
                        <ThinkingIndicator startedAt={t.startedAt} />
                      )}

                      {t.status === "error" && (
                        <div className="animate-rise rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm leading-relaxed text-rose-900">
                                {t.error}
                              </p>
                              <button
                                onClick={() => retry(t)}
                                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                              >
                                <RefreshCw className="h-3.5 w-3.5" /> Try again
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {t.status === "done" && (
                        <AnswerCard
                          answer={t.answer}
                          pinned={pinned.isPinned(t.answer.query)}
                          onTogglePin={() => togglePin(t.answer)}
                          onExplain={() => onExplain(t.answer)}
                          onRate={(v) => rate(t.answer, v)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-line bg-paper/90 px-4 pb-4 pt-3 backdrop-blur sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          {turns.length > 0 && !busy && followUps.length > 0 && (
            <div className="thin-scroll mb-2.5 flex gap-2 overflow-x-auto pb-1">
              {followUps.map((p) => (
                <button
                  key={p.query}
                  onClick={() => ask(p.query)}
                  className="shrink-0 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  {p.query}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-end gap-2 rounded-2xl border border-line-strong bg-surface p-2 shadow-raised transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={`Ask about ${prettifyName(dataset.name)}…`}
              aria-label="Ask a question about your data"
              className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-3 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || busy}
              aria-label="Send"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:bg-line-strong disabled:text-ink-3"
            >
              <ArrowUp className="h-4.5 w-4.5" />
            </button>
          </form>

          <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-ink-3">
            <CornerDownLeft className="h-3 w-3" /> Enter to send · Shift+Enter
            for a new line · AI can be wrong — check the SQL under “How it was
            calculated”
          </p>
        </div>
      </div>
    </div>
  );
}
