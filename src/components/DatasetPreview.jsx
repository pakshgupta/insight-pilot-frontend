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
            credentials: "include", // 👈 send cookies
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
    <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">
            Dataset Preview
          </h2>
          <p className="text-sm text-zinc-500">{datasetName}</p>
        </div>

        <span className="text-xs text-zinc-500">
          Showing first {data.rows.length} rows
        </span>
      </div>

      {/* Table */}
      <div className="overflow-auto max-h-[420px]">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 bg-zinc-50 z-10">
            <tr>
              {data.columns.map((col) => (
                <th
                  key={col}
                  className="px-4 py-3 text-left font-medium text-zinc-600 border-b"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-zinc-50 transition-colors">
                {data.columns.map((col) => (
                  <td
                    key={col}
                    className="px-4 py-2 text-zinc-800 border-b whitespace-nowrap"
                  >
                    {row[col] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
