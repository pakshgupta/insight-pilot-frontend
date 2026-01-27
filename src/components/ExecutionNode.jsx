import { Handle, Position } from "reactflow";

export function ExecutionNode({ data }) {
  const styles = {
    pending: "border-gray-200 bg-gray-50",
    running: "border-amber-400 bg-amber-50 animate-pulse",
    completed: "border-emerald-400 bg-emerald-50",
    error: "border-red-400 bg-red-50",
  };

  return (
    <div
      className={`w-[300px] rounded-xl border p-4 shadow-sm ${styles[data.status]}`}
    >
      <div className="flex items-center gap-2">
        <div className="font-medium text-gray-800">{data.label}</div>

        <span className="ml-auto text-xs text-gray-500 capitalize">
          {data.status}
        </span>
      </div>

      {data.details && (
        <div className="mt-2 text-xs text-gray-600 space-y-1">
          {Object.entries(data.details)
            .slice(0, 3)
            .map(([k, v]) => (
              <div key={k}>
                <span className="text-gray-400">{k}:</span>{" "}
                <span className="font-medium">{String(v).slice(0, 40)}</span>
              </div>
            ))}
        </div>
      )}

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
