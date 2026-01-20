// import { formatChartData } from "../utils/chartHelpers";

import { BarChart } from "./charts/BarChart";
import { ColumnChart } from "./charts/ColumnChart";
import DatasetOverview from "./charts/DatasetOverview";
import { LineChart } from "./charts/LIneChart";
import { PieChart } from "./charts/PieChart";
import { SolidGaugeChart } from "./charts/SolidGaugeChart";

// export const ChartRenderer = ({ chartType, data, config }) => {
//   const formattedData = formatChartData(data, chartType);

//   if (!formattedData) {
//     return (
//       <div className="text-gray-500 text-center py-8">No data to display</div>
//     );
//   }

//   switch (chartType) {
//     case "metric":
//       return (
//         <div className="flex flex-col items-center justify-center h-48">
//           <div className="text-5xl font-bold text-blue-600">
//             {typeof formattedData.value === "number"
//               ? formattedData.value.toLocaleString()
//               : formattedData.value}
//           </div>
//           <div className="text-sm text-gray-600 mt-2">
//             {formattedData.label}
//           </div>
//         </div>
//       );

//     case "line":
//       const maxLineValue = Math.max(...formattedData.map((d) => d.value));
//       return (
//         <div className="h-64 flex items-end justify-around gap-2 px-4 pb-8">
//           {formattedData.map((point, idx) => (
//             <div key={idx} className="flex flex-col items-center flex-1 group">
//               <div className="relative w-full">
//                 <div
//                   className="w-full bg-blue-500 rounded-t transition-all group-hover:bg-blue-600"
//                   style={{
//                     height: `${(point.value / maxLineValue) * 200}px`,
//                     minHeight: "4px",
//                   }}
//                 />
//                 <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
//                   {point.value.toLocaleString()}
//                 </div>
//               </div>
//               <div className="text-xs mt-2 text-gray-600 truncate max-w-full">
//                 {point.label}
//               </div>
//             </div>
//           ))}
//         </div>
//       );

//     case "bar":
//       const maxBarValue = Math.max(...formattedData.map((d) => d.value));
//       return (
//         <div className="space-y-3 p-4">
//           {formattedData.slice(0, 10).map((item, idx) => (
//             <div key={idx} className="flex items-center gap-3 group">
//               <div className="w-32 text-sm text-gray-700 truncate">
//                 {item.label}
//               </div>
//               <div className="flex-1 bg-gray-200 rounded-full h-8 overflow-hidden">
//                 <div
//                   className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all flex items-center justify-end pr-2"
//                   style={{ width: `${(item.value / maxBarValue) * 100}%` }}
//                 >
//                   <span className="text-xs text-white font-medium">
//                     {item.value.toLocaleString()}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       );

//     case "pie":
//       const total = formattedData.reduce((sum, item) => sum + item.value, 0);
//       let currentAngle = 0;

//       return (
//         <div className="flex items-center justify-center h-64 gap-8">
//           {/* SVG Pie Chart */}
//           <svg width="200" height="200" viewBox="0 0 200 200">
//             {formattedData.map((item, idx) => {
//               const percentage = (item.value / total) * 100;
//               const angle = (percentage / 100) * 360;
//               const startAngle = currentAngle;
//               currentAngle += angle;

//               // Calculate path
//               const x1 =
//                 100 + 90 * Math.cos(((startAngle - 90) * Math.PI) / 180);
//               const y1 =
//                 100 + 90 * Math.sin(((startAngle - 90) * Math.PI) / 180);
//               const x2 =
//                 100 +
//                 90 * Math.cos(((startAngle + angle - 90) * Math.PI) / 180);
//               const y2 =
//                 100 +
//                 90 * Math.sin(((startAngle + angle - 90) * Math.PI) / 180);
//               const largeArc = angle > 180 ? 1 : 0;

//               const colors = [
//                 "#3b82f6",
//                 "#8b5cf6",
//                 "#ec4899",
//                 "#f59e0b",
//                 "#10b981",
//               ];

//               return (
//                 <path
//                   key={idx}
//                   d={`M 100 100 L ${x1} ${y1} A 90 90 0 ${largeArc} 1 ${x2} ${y2} Z`}
//                   fill={colors[idx % colors.length]}
//                   className="hover:opacity-80 transition-opacity"
//                 />
//               );
//             })}
//           </svg>

//           {/* Legend */}
//           <div className="space-y-2">
//             {formattedData.map((item, idx) => {
//               const colors = [
//                 "bg-blue-500",
//                 "bg-purple-500",
//                 "bg-pink-500",
//                 "bg-yellow-500",
//                 "bg-green-500",
//               ];
//               const percentage = ((item.value / total) * 100).toFixed(1);

//               return (
//                 <div key={idx} className="flex items-center gap-2 text-sm">
//                   <div
//                     className={`w-3 h-3 rounded ${colors[idx % colors.length]}`}
//                   />
//                   <span className="text-gray-700">{item.name}</span>
//                   <span className="text-gray-500">({percentage}%)</span>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       );

//     default:
//       return <div className="text-gray-500">Unsupported chart type</div>;
//   }
// };

// export default ChartRenderer;

export const ChartRenderer = ({ insight }) => {
  const { chart_type, title, result_data } = insight;

  if (!result_data || result_data.length === 0) return null;

  switch (chart_type) {
    case "card":
      return <DatasetOverview insight={insight} />;
    case "kpi":
      return <SolidGaugeChart result_data={result_data} title={title} />;
    case "line":
      return <LineChart result_data={result_data} title={title} />;
    case "bar":
      return <BarChart result_data={result_data} title={title} />;
    case "column":
      return <ColumnChart result_data={result_data} title={title} />;
    case "pie":
      return <PieChart result_data={result_data} title={title} />;
    default:
      return null;
  }
};
