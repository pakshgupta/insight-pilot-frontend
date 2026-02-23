// // components/SavedInsights.jsx

// import { useInsightsContext } from "../contexts/InsightsContext";

// export default function SavedInsights() {
//   const { insights, removeInsight, clearInsights } = useInsightsContext();

//   if (!insights.length)
//     return <p className="text-gray-500">No saved insights yet</p>;

//   return (
//     <div className="space-y-4">
//       <div className="flex justify-between">
//         <h2 className="font-bold text-lg">Saved Insights</h2>

//         <button onClick={clearInsights} className="text-red-500">
//           Clear All
//         </button>
//       </div>

//       {insights.map((insight) => (
//         <div key={insight.id} className="border p-4 rounded-xl">
//           <p className="font-medium">{insight.query}</p>

//           <button
//             onClick={() => removeInsight(insight.id)}
//             className="text-sm text-red-400"
//           >
//             Delete
//           </button>
//         </div>
//       ))}
//     </div>
//   );
// }

import { useInsightsContext } from "../contexts/InsightsContext";
import { exportImage, exportPDF } from "../utils/exportInsights";
import { ResultCard } from "./ResultCard";

export default function SavedInsights() {
  const { insights, removeInsight, clearInsights } = useInsightsContext();

  if (!insights.length)
    return <p className="text-gray-500">No saved insights yet</p>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between">
        <h2 className="font-bold text-lg">Saved Insights</h2>

        <button onClick={clearInsights} className="text-red-500">
          Clear All
        </button>
      </div>

      {/* Insights */}
      {insights.map((insight) => (
        <div key={insight.id} className="relative">
          <ResultCard result={insight} />

          <button
            onClick={() => exportImage(insight.id)}
            style={{
              background: "#ffffff",
              color: "#000000",
            }}
            className="px-3 py-1 border rounded"
          >
            Export PNG
          </button>

          <button
            onClick={() => exportPDF(insight.id)}
            style={{
              background: "#ffffff",
              color: "#000000",
            }}
            className="px-3 py-1 border rounded"
          >
            Export PDF
          </button>
          {/* Delete */}
          <button
            onClick={() => removeInsight(insight.id)}
            className="absolute top-2 right-2 text-red-400"
          >
            Delete
          </button>
        </div>
      ))}

      <div className="flex gap-3 mt-3"></div>
    </div>
  );
}
