import { Handle, Position } from "reactflow";

export function FlowNode({ data }) {
  const statusStyles = {
    pending: "border-gray-200 bg-gray-50",
    running: "border-amber-400 bg-amber-50 animate-pulse",
    completed: "border-emerald-400 bg-emerald-50",
    error: "border-red-400 bg-red-50",
  };

  return (
    <div
      className={`w-[260px] rounded-xl border p-4 shadow-sm ${statusStyles[data.status]}`}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-800">{data.label}</span>
        <span className="ml-auto text-xs text-gray-500 capitalize">
          {data.status}
        </span>
      </div>

      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
