// const SolidGaugeChart = ({ result_data, max = 100000000 }) => {
//   const value = Number(result_data?.[0]?.total ?? 0);
//   const options = {
//     chart: {
//       type: "solidgauge",
//       height: "220px",
//     },

import { ChartRenderer } from "./ChartRender";
import CorrelationScatterChart from "./charts/CorrelationScatterChart";
import DistributionHistogram from "./charts/DistributionHistogram";
import KPIGridCard from "./charts/MetrixBox";
import MultiSeriesTrendChart from "./charts/MultiSeriesTrendChart";
import SmoothedTrendChart from "./charts/SmoothedTrendChart";
import StackedBarChart from "./charts/StackedBarChart";
import TopNBarChart from "./charts/TopNBarChart";
import TrendInsightChart from "./charts/TrendInsightsChart";

//     title: undefined,

//     pane: {
//       center: ["50%", "60%"],
//       size: "100%",
//       startAngle: -90,
//       endAngle: 90,
//       background: {
//         innerRadius: "60%",
//         outerRadius: "100%",
//         shape: "arc",
//       },
//     },

//     tooltip: {
//       enabled: false,
//     },

//     yAxis: {
//       min: 0,
//       max,
//       stops: [
//         [0.3, "#ef4444"], // red
//         [0.6, "#f59e0b"], // amber
//         [1, "#22c55e"], // green
//       ],
//       lineWidth: 0,
//       tickWidth: 0,
//       minorTickInterval: undefined,
//       tickAmount: 2,
//       labels: {
//         enabled: false,
//       },
//     },

//     plotOptions: {
//       solidgauge: {
//         dataLabels: {
//           y: -20,
//           borderWidth: 0,
//           useHTML: true,
//           format: `
//             <div style="text-align:center">
//               <span style="font-size:24px;font-weight:600">
//                 {y}
//               </span><br/>
//               <span style="font-size:12px;color:#666">
//                 Score
//               </span>
//             </div>
//           `,
//         },
//       },
//     },

//     series: [
//       {
//         type: "solidgauge",
//         name: "Value",
//         data: [value],
//       },
//     ],
//   };

//   return <HighchartsReact highcharts={Highcharts} options={options} />;
// };

const InsightChart = ({ insights }) => {
  // const { chart_type, title, result_data } = insight;

  // // ---------- KPI ----------
  // if (chart_type === "kpi") {
  //   return <SolidGaugeChart result_data={result_data} />;
  // }

  // // ---------- LINE ----------
  // if (chart_type === "line") {
  //   const seriesData = result_data.map((d) => [
  //     new Date(d.date).getTime(),
  //     Number(d.total),
  //   ]);

  //   const options = {
  //     chart: {
  //       type: "areaspline",
  //       zoomType: "x",
  //     },

  //     title: { text: title },

  //     xAxis: {
  //       type: "datetime",
  //       tickPixelInterval: 120,
  //     },

  //     yAxis: {
  //       title: { text: "Unit Price" },
  //     },

  //     boost: {
  //       enabled: true,
  //       useGPUTranslations: true,
  //     },

  //     plotOptions: {
  //       series: {
  //         boostThreshold: 500,
  //         marker: { enabled: false },
  //         lineWidth: 1,
  //       },
  //       areaspline: {
  //         fillOpacity: 0.18,
  //       },
  //     },

  //     series: [
  //       {
  //         name: "Unit price trend",
  //         data: seriesData,
  //         color: "#2563eb",

  //         // ⭐ THIS IS THE MAGIC
  //         dataGrouping: {
  //           enabled: true,
  //           approximation: "average",
  //           units: [
  //             ["day", [1]],
  //             ["week", [1]],
  //             ["month", [1]],
  //           ],
  //         },
  //       },
  //     ],
  //   };

  //   return <HighchartsReact highcharts={Highcharts} options={options} />;
  // }

  // // ---------- BAR ----------
  // if (chart_type === "bar") {
  //   const categories = result_data.map((d) => d.product_name);
  //   const seriesData = result_data.map((d) => Number(d.total));

  //   const options = {
  //     chart: { type: "bar" },
  //     title: { text: title },
  //     xAxis: { categories },
  //     yAxis: { title: { text: "Total" } },
  //     series: [
  //       {
  //         name: title,
  //         data: seriesData,
  //         colorByPoint: true,
  //       },
  //     ],
  //   };

  //   return <HighchartsReact highcharts={Highcharts} options={options} />;
  // }

  // return null;
  if (!insights || insights.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
        <p className="text-gray-500">No insights available</p>
      </div>
    );
  }

  // Organize charts by priority
  const overviewInsight = insights.find(
    (i) => i.chart_type === "card" && i.metadata?.isOverview,
  );
  const kpiGridInsights = insights.filter((i) => i.chart_type === "kpi_grid");

  const trends = insights.filter((i) => i.chart_type === "line");

  const someothTrends = insights.filter((i) => i.chart_type === "line_multi");

  const DistributionHistograms = insights.filter(
    (i) => i.chart_type === "histogram",
  );

  const MultiSeriesTrendCharts = insights.filter(
    (i) => i.chart_type === "line_multi_series",
  );

  const breakdowns = insights.filter((i) =>
    ["bar", "column", "pie"].includes(i.chart_type),
  );

  const CorrelationScatterCharts = insights.filter(
    (i) => i.chart_type === "scatter",
  );

  const stackedBars = insights.filter((i) => i.chart_type === "stacked_bar");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* ================= HEADER ================= */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 mt-2">
            Real-time insights and performance metrics
          </p>
        </div>

        {/* ======================================================
          TOP SECTION — WHAT IS HAPPENING NOW
         ====================================================== */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">Snapshot</h2>

          {/* Overview */}
          {overviewInsight && <ChartRenderer insight={overviewInsight} />}

          {/* KPI grids */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {kpiGridInsights.map((insight) => (
              <KPIGridCard key={insight.id} insight={insight} />
            ))}
          </div>
        </section>

        {/* ======================================================
          MIDDLE SECTION — WHY IS IT HAPPENING
         ====================================================== */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Trends & Drivers
          </h2>

          {/* Primary trends — full width */}
          {trends.map((insight) => (
            <TrendInsightChart key={insight.id} insight={insight} />
          ))}

          {/* Smoothed + multi-series trends side-by-side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {someothTrends.map((insight) => (
              <SmoothedTrendChart key={insight.id} insight={insight} />
            ))}

            {MultiSeriesTrendCharts.map((insight) => (
              <MultiSeriesTrendChart key={insight.id} insight={insight} />
            ))}
          </div>
        </section>

        {/* ======================================================
          BOTTOM SECTION — WHERE IS IT HAPPENING
         ====================================================== */}
        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Breakdown & Distribution
          </h2>

          {/* Top-N + Stacked bars */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {breakdowns.map((insight) => (
              <TopNBarChart key={insight.id} insight={insight} />
            ))}

            {stackedBars.map((insight) => (
              <StackedBarChart key={insight.id} insight={insight} />
            ))}
          </div>

          {/* Distribution + Correlation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {DistributionHistograms.map((insight) => (
              <DistributionHistogram key={insight.id} insight={insight} />
            ))}

            {CorrelationScatterCharts.map((insight) => (
              <CorrelationScatterChart key={insight.id} insight={insight} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default InsightChart;
