import { TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const fmt = (n) =>
  n == null
    ? "—"
    : n >= 1e6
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
  const isForecast = payload[0]?.payload?.is_forecast;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-xs min-w-[160px]">
      <p className="text-gray-500 mb-2 font-medium flex items-center gap-1.5">
        {isForecast && (
          <span className="text-indigo-500 font-bold">projected</span>
        )}
        {label}
      </p>
      {payload.map((p, i) =>
        p.value != null ? (
          <div key={i} className="flex justify-between gap-4 mb-1">
            <span className="text-gray-500">{p.name}</span>
            <span className="font-semibold text-gray-900">{fmt(p.value)}</span>
          </div>
        ) : null,
      )}
    </div>
  );
};

const confidenceConfig = {
  high: {
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    bar: "bg-emerald-500",
  },
  moderate: {
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    bar: "bg-amber-500",
  },
  low: {
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    bar: "bg-red-400",
  },
};

const ForecastChart = ({ insight }) => {
  const { combined = [], regression = {} } =
    insight.result_data ?? insight.resultData ?? {};

  const conf =
    confidenceConfig[regression.confidenceLabel] ?? confidenceConfig.moderate;
  const rSquared = regression.rSquared ?? 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              <TrendingUp className="w-3 h-3" />
              Forecast
            </span>
          </div>
          <h3 className="text-base font-semibold text-gray-900">
            {insight.title}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            Linear regression · {regression.dataPoints ?? "—"} data points
          </p>
        </div>

        {/* R² confidence badge */}
        <div
          className={`flex-shrink-0 rounded-lg border px-4 py-3 text-center ${conf.bg} ${conf.border}`}
        >
          <p className={`text-2xl font-bold tabular-nums ${conf.color}`}>
            {rSquared.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">R² score</p>
          <p className={`text-xs font-semibold capitalize mt-1 ${conf.color}`}>
            {regression.confidenceLabel ?? "—"} confidence
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 mb-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-5 h-0.5 bg-blue-500 inline-block rounded" />
          historical
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-5 border-t-2 border-dashed border-indigo-400 inline-block" />
          forecast
        </span>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={combined}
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
            interval={Math.floor(combined.length / 7)}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          {/* Historical — solid blue */}
          <Line
            dataKey="actual_total"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            name="actual"
            connectNulls={false}
          />
          {/* Forecast — dashed indigo */}
          <Line
            dataKey="forecast_total"
            stroke="#6366f1"
            strokeWidth={2}
            dot={false}
            name="forecast"
            strokeDasharray="5 4"
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Model info bar */}
      <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4 text-xs">
        {[
          ["Model", "Linear Regression"],
          ["Data Points", regression.dataPoints ?? "—"],
          ["Periods Ahead", insight.metadata?.forecastPeriods ?? "—"],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-gray-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              {label}
            </p>
            <p className="text-gray-800 font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {/* Confidence warning for low R² */}
      {regression.confidenceLabel === "low" && (
        <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700">
          ⚠ Low R² ({rSquared.toFixed(2)}) — this data may not follow a strong
          linear trend. Treat the forecast as directional only.
        </div>
      )}
    </div>
  );
};

export default ForecastChart;
