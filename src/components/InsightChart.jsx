import { ChartRenderer } from "./ChartRender";
import AnomalyChart from "./charts/AnomalyChart";
import CorrelationScatterChart from "./charts/CorrelationScatterChart";
import DistributionHistogram from "./charts/DistributionHistogram";
import DrillDownTopNChart from "./charts/DrillDownTopNChart";
import ForecastChart from "./charts/ForecastChart";
import KPIGridCard from "./charts/MetrixBox";
import MultiSeriesTrendChart from "./charts/MultiSeriesTrendChart";
import SmoothedTrendChart from "./charts/SmoothedTrendChart";
import StackedBarChart from "./charts/StackedBarChart";
import TopNBarChart from "./charts/TopNBarChart";
import TrendInsightChart from "./charts/TrendInsightsChart";

/**
 * InsightChart
 *
 * Renders the full auto-insights dashboard for a selected dataset.
 *
 * New chart types handled (from InsightsAnalyser updates):
 *   "line_annotated"  → AnomalyChart
 *   "line_forecast"   → ForecastChart
 *   "top_n" w/ drill  → DrillDownTopNChart (replaces plain TopNBarChart
 *                        when breakdownColumn is available via metadata)
 *
 * Props:
 *   insights    - array of insight objects from GET /api/datasets/:id/insights
 *   datasetId   - string | number, needed for the drill-down API call
 *
 * DrillDown configuration:
 *   The DrillDownTopNChart needs to know which SQL columns to use for
 *   the drill-down POST. These come from the insight's metadata where
 *   possible, but you can extend the insight metadata in the backend
 *   to include breakdownColumn / filterColumn explicitly.
 *   For now, sane defaults are inferred:
 *     filterCol    = insight.metadata.xAxis (the dimension column)
 *     metricCol    = insight.metadata.yAxis (the metric column)
 *     breakdownCol = second dimension from businessContext.dimensions
 *                    — pass this down from your dataset context if available,
 *                    or hardcode per-project.
 */
const InsightChart = ({ insights, datasetId, secondaryDimension = null }) => {
  if (!insights || insights.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No insights available</p>
      </div>
    );
  }

  // ── Organise by chart type (existing logic unchanged) ─────────────────────
  const overviewInsight = insights.find(
    (i) => i.chart_type === "card" && i.metadata?.isOverview,
  );
  const kpiGridInsights = insights.filter((i) => i.chart_type === "kpi_grid");
  const trends = insights.filter((i) => i.chart_type === "line");
  const smoothedTrends = insights.filter((i) => i.chart_type === "line_multi");
  const histograms = insights.filter((i) => i.chart_type === "histogram");
  const multiSeries = insights.filter(
    (i) => i.chart_type === "line_multi_series",
  );
  const scatters = insights.filter((i) => i.chart_type === "scatter");
  const stackedBars = insights.filter((i) => i.chart_type === "stacked_bar");

  // Top N — keep existing component as fallback, use drill-down version when
  // we have a datasetId and a secondary dimension to break into.
  const topNInsights = insights.filter(
    (i) =>
      ["bar", "column", "pie"].includes(i.chart_type) &&
      i.insight_type === "top_n",
  );

  // ── NEW: separate new chart types ─────────────────────────────────────────
  const anomalyInsights = insights.filter(
    (i) => i.chart_type === "line_annotated",
  );
  const forecastInsights = insights.filter(
    (i) => i.chart_type === "line_forecast",
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* ── HEADER ──────────────────────────────────────────────────────── */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Real-time insights and performance metrics
          </p>
        </div>

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 1 — SNAPSHOT (what is happening right now)
        ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">Snapshot</h2>

          {overviewInsight && <ChartRenderer insight={overviewInsight} />}

          <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
            {kpiGridInsights.map((insight) => (
              <KPIGridCard key={insight.id} insight={insight} />
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 2 — ANOMALIES & ALERTS  ← NEW
            Surfaced early because anomaly insights get high priority (93)
            from prioritizeBySignificance when anomalies exist.
        ══════════════════════════════════════════════════════════════════ */}
        {anomalyInsights.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              Anomalies & Alerts
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-700">
                {anomalyInsights.reduce(
                  (sum, i) =>
                    sum +
                    (i.result_data?.summary?.anomalyCount ??
                      i.resultData?.summary?.anomalyCount ??
                      0),
                  0,
                )}{" "}
                flagged
              </span>
            </h2>
            {anomalyInsights.map((insight) => (
              <AnomalyChart key={insight.id} insight={insight} />
            ))}
          </section>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 3 — TRENDS & DRIVERS (why is it happening)
        ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Trends & Drivers
          </h2>

          {trends.map((insight) => (
            <TrendInsightChart key={insight.id} insight={insight} />
          ))}

          {smoothedTrends.map((insight) => (
            <SmoothedTrendChart key={insight.id} insight={insight} />
          ))}

          {multiSeries.map((insight) => (
            <MultiSeriesTrendChart key={insight.id} insight={insight} />
          ))}

          {/* ── FORECAST ← NEW ──────────────────────────────────────────── */}
          {forecastInsights.length > 0 && (
            <div className="space-y-4">
              {forecastInsights.map((insight) => (
                <ForecastChart key={insight.id} insight={insight} />
              ))}
            </div>
          )}
        </section>

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 4 — BREAKDOWN & DISTRIBUTION (where is it happening)
        ══════════════════════════════════════════════════════════════════ */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Breakdown & Distribution
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {topNInsights.map((insight) =>
              // Use DrillDownTopNChart when we have enough context for a
              // drill-down, fall back to the plain TopNBarChart otherwise.
              datasetId && secondaryDimension ? (
                <DrillDownTopNChart
                  key={insight.id}
                  insight={insight}
                  datasetId={datasetId}
                  // The column to filter on (e.g. "region") comes from
                  // the insight's xAxis metadata set by the backend.
                  // filterCol={insight.metadata?.xAxis}
                  filterCol={insight.metadata?.filterSqlName}
                  metricCol={insight.metadata?.metricSqlName}
                  // The column to aggregate (e.g. "revenue") comes from
                  // the insight's yAxis metadata.
                  // metricCol={insight.metadata?.yAxis}
                  // The secondary dimension to break down into — passed
                  // in from the parent (comes from businessContext.dimensions[1])
                  breakdownCol={secondaryDimension}
                />
              ) : (
                <TopNBarChart key={insight.id} insight={insight} />
              ),
            )}

            {stackedBars.map((insight) => (
              <StackedBarChart key={insight.id} insight={insight} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {histograms.map((insight) => (
              <DistributionHistogram key={insight.id} insight={insight} />
            ))}

            {scatters.map((insight) => (
              <CorrelationScatterChart key={insight.id} insight={insight} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default InsightChart;
