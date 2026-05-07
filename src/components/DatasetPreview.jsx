import { FileSpreadsheet, Rows3 } from "lucide-react";
import { useEffect, useState } from "react";
import ErrorState from "./ErrorState";
import EmptyState from "./ExptyState";
import PreviewSkeleton from "./PreviewSkeleton";

export default function DatasetPreview({ datasetId, datasetName }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/files/datasets/${datasetId}/preview`,
          {
            credentials: "include",
          },
        );

        if (!res.ok) throw new Error("Failed to load preview");

        const json = await res.json();
        setData(json.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [datasetId]);

  if (loading) return <PreviewSkeleton />;
  if (error) return <ErrorState message={error} />;
  if (!data || data.rows.length === 0) return <EmptyState />;

  return (
    <div className="rounded-2xl border border-gray-200/60 bg-white shadow-lg shadow-gray-200/40 overflow-hidden">
      {/* Header with gradient accent */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-indigo-600/5 to-purple-600/5" />
        <div className="relative px-6 py-5 border-b border-gray-200/60 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Icon */}
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                <FileSpreadsheet className="w-5 h-5 text-white" />
              </div>

              {/* Title and metadata */}
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  Dataset Preview
                </h2>
                <p className="text-sm text-gray-600 mt-0.5 font-medium">
                  {datasetName}
                </p>
              </div>
            </div>

            {/* Row count badge */}
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl">
              <Rows3 className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-semibold text-gray-700">
                {data.rows.length} rows
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Table container with custom scrollbar */}
      <div className="overflow-auto max-h-[520px] custom-scrollbar">
        <table className="min-w-full">
          {/* Sticky header with gradient */}
          <thead className="sticky top-0 z-10">
            <tr className="bg-gradient-to-br from-gray-50 to-gray-100/80 backdrop-blur-md border-b-2 border-gray-200">
              {data.columns.map((col, idx) => (
                <th
                  key={col}
                  className={`px-5 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider ${
                    idx === 0
                      ? "sticky left-0 bg-gradient-to-br from-gray-50 to-gray-100/80 backdrop-blur-md z-10 shadow-[2px_0_8px_-2px_rgba(0,0,0,0.1)]"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    {col}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* Table body with alternating rows */}
          <tbody className="divide-y divide-gray-100">
            {data.rows.map((row, idx) => (
              <tr
                key={idx}
                className="group hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/30 transition-all duration-200"
              >
                {data.columns.map((col, colIdx) => (
                  <td
                    key={col}
                    className={`px-5 py-3.5 text-sm text-gray-800 ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    } group-hover:bg-transparent transition-colors ${
                      colIdx === 0
                        ? "sticky left-0 z-[5] font-medium shadow-[2px_0_8px_-2px_rgba(0,0,0,0.05)] group-hover:shadow-[2px_0_12px_-2px_rgba(0,0,0,0.1)]"
                        : ""
                    }`}
                  >
                    <div className="max-w-xs truncate">
                      {row[col] ?? (
                        <span className="text-gray-400 italic">null</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer info */}
      <div className="px-6 py-3 bg-gradient-to-r from-gray-50 to-gray-100/50 border-t border-gray-200">
        <p className="text-xs text-gray-600 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px]">
            i
          </span>
          Showing first {data.rows.length} rows • Scroll horizontally for more
          columns
        </p>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f9fafb;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #cbd5e1 0%, #94a3b8 100%);
          border-radius: 4px;
          border: 2px solid #f9fafb;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #94a3b8 0%, #64748b 100%);
        }
        .custom-scrollbar::-webkit-scrollbar-corner {
          background: #f9fafb;
        }
      `}</style>
    </div>
  );
}
