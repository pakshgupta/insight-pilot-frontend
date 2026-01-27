import { ExecutionFlowGraph } from "./ExecutionFlowGraph";

function ExplainabilityPanel({ open, onClose, explainability }) {
  if (!open) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-[420px] bg-white border-l p-4">
      <h2 className="font-semibold mb-2">How this was calculated</h2>

      <div className="text-sm text-gray-600 mb-4">
        {/* Metric: {explainability.metric} */}
      </div>

      <ExecutionFlowGraph executionFlow={explainability} />

      <button onClick={onClose} className="mt-4 text-sm text-blue-600">
        Close
      </button>
    </div>
  );
}
export default ExplainabilityPanel;
