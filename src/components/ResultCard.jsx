import { useInsightsContext } from "../contexts/InsightsContext";
import ChartSection from "./ChartSection";
import FooterActions from "./FooterSection";
import SummarySection from "./SummarySection";

export function ResultCard({ result }) {
  // const result = {
  //   question: "Show revenue trend for last 7 days",

  //   summary:
  //     "Revenue rose steadily this week, with a noticeable spike on Friday driven primarily by repeat customers.",

  //   chart: {
  //     type: "line",
  //     title: "Revenue – Last 7 Days",
  //     xAxis: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  //     series: [
  //       {
  //         name: "Revenue",
  //         data: [12000, 13500, 14200, 15000, 17800, 16500, 17000],
  //       },
  //     ],
  //   },

  //   table: {
  //     columns: ["Date", "Revenue", "Orders"],
  //     rows: [
  //       ["Mon", 12000, 98],
  //       ["Tue", 13500, 110],
  //       ["Wed", 14200, 115],
  //       ["Thu", 15000, 120],
  //       ["Fri", 17800, 145],
  //       ["Sat", 16500, 130],
  //       ["Sun", 17000, 138],
  //     ],
  //   },

  //   confidence: 0.92,
  // };
  console.log("This is the reuslt", result);
  const { addInsight } = useInsightsContext();
  return (
    <div
      className="rounded-2xl border bg-white p-6 space-y-6"
      id={`chart-export-${result.id}`}
    >
      {result?.query}
      <SummarySection summary={result?.summary} />
      <ChartSection
        chartType={result?.chart.type}
        config={result?.chart?.config?.series}
      />
      {/* <TableSection table={result.table} /> */}
      <FooterActions explainability={result?.executionFlow} />
      <div className="flex gap-3">
        <button
          onClick={() => addInsight(result)}
          className="px-4 py-2 bg-black text-white rounded-lg"
        >
          Save Insight
        </button>
      </div>
    </div>
  );
}
