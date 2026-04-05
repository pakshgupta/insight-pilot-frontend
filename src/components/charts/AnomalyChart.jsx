import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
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

const shortDate = (d) => {
  const dt = new Date(d);
  return `${dt.getMonth() + 1}/${dt.getDate()}`;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs min-w-[160px]">
      <p className="text-gray-500 mb-2 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex justify-between gap-4 mb-1">
          <span className="text-gray-500">{p.name}</span>
          <span className="font-semibold text-gray-900">{fmt(p.value)}</span>
        </div>
      ))}
      {d?.is_anomaly && (
        <div
          className={`mt-2 pt-2 border-t text-xs font-semibold ${
            d.anomaly_direction === "spike"
              ? "text-orange-600 border-orange-100"
              : "text-red-600 border-red-100"
          }`}
        >
          ⚠ {d.anomaly_direction} · z = {d.z_score > 0 ? "+" : ""}
          {d.z_score}
        </div>
      )}
    </div>
  );
};

const AnomalyChart = ({ insight }) => {
  const {
    series = [],
    anomalies = [],
    summary = {},
  } = insight.result_data ?? insight.resultData ?? {};

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200">
              <AlertTriangle className="w-3 h-3" />
              Anomaly Detection
            </span>
          </div>
          <h3 className="text-base font-semibold text-gray-900">
            {insight.title}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {summary.anomalyCount === 0
              ? "No anomalies detected in this period"
              : `${summary.anomalyCount} unusual period${summary.anomalyCount > 1 ? "s" : ""} detected`}
          </p>
        </div>

        {/* Summary pills */}
        <div className="flex gap-2 flex-shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orange-50 border border-orange-100">
            <TrendingUp className="w-3.5 h-3.5 text-orange-600" />
            <span className="text-sm font-bold text-orange-700">
              {summary.spikeCount ?? 0}
            </span>
            <span className="text-xs text-orange-500">spikes</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 border border-red-100">
            <TrendingDown className="w-3.5 h-3.5 text-red-600" />
            <span className="text-sm font-bold text-red-700">
              {summary.dipCount ?? 0}
            </span>
            <span className="text-xs text-red-500">dips</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-0.5 bg-blue-500 inline-block rounded" />
          actual
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 border-t-2 border-dashed border-gray-300 inline-block" />
          rolling mean
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" />
          spike
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
          dip
        </span>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart
          data={series}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        >
          <CartesianGrid
            stroke="#f1f5f9"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="period"
            tickFormatter={shortDate}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval={Math.floor(series.length / 6)}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            dataKey="rolling_mean"
            stroke="#cbd5e1"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={false}
            name="rolling mean"
          />
          <Line
            dataKey="total"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="actual"
          />
          {/* Anomaly overlay dots */}
          {series
            .filter((d) => d.is_anomaly)
            .map((d) => (
              <ReferenceDot
                key={d.period}
                x={d.period}
                y={d.total}
                r={6}
                fill={d.anomaly_direction === "spike" ? "#f97316" : "#ef4444"}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
        </ComposedChart>
      </ResponsiveContainer>

      {/* Anomaly cards — only shown when anomalies exist */}
      {anomalies.length > 0 && (
        <div className="mt-5 pt-5 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Flagged Periods
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {anomalies.map((a) => (
              <div
                key={a.period}
                className={`rounded-lg border p-3 ${
                  a.anomaly_direction === "spike"
                    ? "bg-orange-50 border-orange-200"
                    : "bg-red-50 border-red-200"
                }`}
              >
                <p className="text-xs text-gray-500 mb-1">{a.period}</p>
                <p
                  className={`text-lg font-bold ${
                    a.anomaly_direction === "spike"
                      ? "text-orange-700"
                      : "text-red-700"
                  }`}
                >
                  {fmt(a.total)}
                </p>
                <p
                  className={`text-xs mt-1 font-medium ${
                    a.anomaly_direction === "spike"
                      ? "text-orange-500"
                      : "text-red-500"
                  }`}
                >
                  z = {a.z_score > 0 ? "+" : ""}
                  {a.z_score} · {a.anomaly_direction}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomalyChart;
