import { ArrowLeft, ChevronRight, Loader2 } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const fmt = (n) =>
  n >= 1e6
    ? `$${(n / 1e6).toFixed(1)}M`
    : n >= 1e3
      ? `$${(n / 1e3).toFixed(0)}K`
      : `$${Number(n).toLocaleString()}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs">
      <p className="text-gray-500 mb-1">{label}</p>
      <p className="font-semibold text-gray-900">{fmt(payload[0].value)}</p>
      {payload[0]?.payload?.percentage != null && (
        <p className="text-gray-400 mt-0.5">{payload[0].payload.percentage}%</p>
      )}
    </div>
  );
};

const COLORS = [
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#14b8a6",
  "#22c55e",
  "#eab308",
  "#ef4444",
  "#64748b",
];

/**
 * DrillDownTopNChart
 *
 * Props:
 *  insight       - the top_n insight object from your API
 *  datasetId     - the dataset id (needed for the drilldown API call)
 *  breakdownCol  - sql column to break down by when drilling (e.g. "product_category")
 *  metricCol     - sql column being aggregated (e.g. "revenue")
 *  filterCol     - sql column that was clicked (e.g. "region") — defaults to insight's dimension
 *  dateCol       - optional, for time-series drill-down instead of breakdown
 */
const DrillDownTopNChart = ({
  insight,
  datasetId,
  breakdownCol,
  metricCol,
  filterCol,
  dateCol = null,
}) => {
  const [drilling, setDrilling] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [drillInsight, setDrillInsight] = useState(null);
  const [error, setError] = useState(null);

  const rawData = insight.result_data ?? insight.resultData ?? [];

  const handleBarClick = async (barData) => {
    console.log("Bar clicked:", barData);
    if (!barData) return;
    // const clickedValue = barData.activePayload?.[0]?.payload?.category;
    const clickedValue = barData.activeLabel;
    if (!clickedValue) return;

    setSelected(clickedValue);
    setDrilling(true);
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/files/datasets/${datasetId}/drilldown`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: "include",
          body: JSON.stringify({
            filterColumn: filterCol ?? insight.metadata?.xAxis ?? "category",
            filterValue: clickedValue,
            breakdownColumn: "category",
            metricColumn: metricCol ?? insight.metadata?.yAxis ?? "total",
            metricName: insight.title?.split(" by ")?.[0] ?? "Metric",
            dateColumn: dateCol,
            dateGranularity: "month",
          }),
          // body: JSON.stringify({
          //   filterColumn: "product_name",
          //   filterValue: clickedValue,
          //   breakdownColumn: "category",
          //   metricColumn: "unit_price",
          //   metricName: "Top 10 product",
          //   dateColumn: null,
          //   dateGranularity: "month",
          // }),
        },
      );

      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? "Drill-down failed");
      setDrillInsight(json.insight);
    } catch (e) {
      setError(e.message);
      setDrilling(false);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setDrilling(false);
    setDrillInsight(null);
    setSelected(null);
    setError(null);
  };

  // Which data to render
  const displayData =
    drilling && drillInsight
      ? (drillInsight.result_data ?? drillInsight.resultData ?? [])
      : rawData;

  const displayTitle =
    drilling && drillInsight ? drillInsight.title : insight.title;

  const breadcrumb = drillInsight?.metadata?.breadcrumb;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              {drilling ? "Drill-down" : "Top N"}
            </span>
            {drilling && (
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs text-gray-500 bg-gray-100 hover:bg-gray-200 transition-colors border border-gray-200"
              >
                <ArrowLeft className="w-3 h-3" />
                back
              </button>
            )}
          </div>
          {breadcrumb && (
            <p className="text-xs text-gray-400 font-mono mb-1">{breadcrumb}</p>
          )}
          <h3 className="text-base font-semibold text-gray-900 truncate">
            {loading ? "Loading breakdown…" : displayTitle}
          </h3>
        </div>

        {!drilling && breakdownCol && (
          <p className="text-xs text-gray-400 flex-shrink-0 ml-4 mt-1">
            click a bar to drill down
            <ChevronRight className="w-3 h-3 inline ml-0.5" />
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading ? (
        <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          Fetching breakdown for{" "}
          <span className="font-semibold text-gray-600">{selected}</span>…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={displayData}
            margin={{ top: 8, right: 8, left: 0, bottom: 36 }}
            onClick={!drilling && breakdownCol ? handleBarClick : undefined}
            style={{
              cursor: !drilling && breakdownCol ? "pointer" : "default",
            }}
          >
            <CartesianGrid
              stroke="#f1f5f9"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="category"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              angle={-20}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="total" radius={[4, 4, 0, 0]} name="total">
              {displayData.map((_, i) => (
                <Cell
                  key={i}
                  fill={drilling ? "#6366f1" : COLORS[i % COLORS.length]}
                  fillOpacity={drilling ? 0.85 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Drill-down detail table */}
      {drilling && drillInsight && !loading && (
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Breakdown — {selected}
          </p>
          <div className="space-y-2">
            {displayData.map((row, i) => (
              <div key={row.category} className="flex items-center gap-3">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className="text-sm text-gray-700 flex-1 truncate">
                  {row.category}
                </span>
                {row.percentage != null && (
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {row.percentage}%
                  </span>
                )}
                <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${row.percentage ?? 0}%`,
                      background: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-900 w-20 text-right tabular-nums">
                  {fmt(row.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DrillDownTopNChart;
