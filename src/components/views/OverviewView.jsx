import { Loader2, Printer } from "lucide-react";
import { useInsights } from "../../hooks/useInsights";
import KeyFindings from "../findings/KeyFindings";
import InsightChart from "../InsightChart";
import ErrorBoundary from "../ui/ErrorBoundary";
import ReportHeader from "../ui/ReportHeader";

export default function OverviewView({ dataset, onAsk }) {
  const { insights, loading, error } = useInsights(dataset.id);

  const secondaryDimension =
    insights?.find((i) => i.insight_type === "multi_dimensional")?.metadata
      ?.stackBy ?? null;

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <ReportHeader title="Overview report" dataset={dataset} />

        <ErrorBoundary>
          <KeyFindings
            datasetId={dataset.id}
            datasetName={dataset.name}
            onAsk={onAsk}
            actions={
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 shadow-card transition hover:border-line-strong hover:text-ink"
              >
                <Printer className="h-3.5 w-3.5" /> Export report
              </button>
            }
          />
        </ErrorBoundary>

        <div className="flex items-center gap-3 pt-4">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Charts</h2>
          <span className="h-px flex-1 bg-line" />
        </div>

        {loading && (
          <div className="flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-900">
            <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
            <p>
              <span className="font-medium">Building your overview.</span>{" "}
              We&apos;re profiling every column and looking for trends,
              outliers and breakdowns — usually under a minute.
            </p>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            Couldn&apos;t load the overview ({error}). You can still ask
            questions in the Ask tab.
          </div>
        )}

        {!error && !loading && insights.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-10 text-center">
            <p className="text-sm font-medium text-ink">
              No automatic insights for this dataset yet
            </p>
            <p className="mt-1 text-sm text-ink-3">
              Head to the Ask tab to explore it with questions.
            </p>
          </div>
        )}

        {(loading || insights.length > 0) && (
          <ErrorBoundary>
            <InsightChart
              insights={insights}
              loading={loading}
              datasetId={dataset.id}
              secondaryDimension={secondaryDimension}
            />
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
}
