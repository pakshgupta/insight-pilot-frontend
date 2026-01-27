import ReactFlow, { Background } from "reactflow";
import "reactflow/dist/style.css";
import { buildFlowGraph } from "../utils/builtFlowGraph";
import { ExecutionNode } from "./ExecutionNode";

const nodeTypes = {
  execution: ExecutionNode,
};

export function ExecutionFlowGraph({ executionFlow }) {
  const nodesData = buildFlowGraph(executionFlow);

  const nodes = nodesData.map((node, index) => ({
    id: node.id,
    type: "execution",
    position: { x: 0, y: index * 120 },
    data: node,
  }));

  const edges = nodes.slice(1).map((node, index) => ({
    id: `e${nodes[index].id}-${node.id}`,
    source: nodes[index].id,
    target: node.id,
    animated: nodes[index].data.status === "running",
    style: { strokeWidth: 2, stroke: "#CBD5E1" },
  }));

  return (
    <div className="h-[520px] rounded-xl border bg-white">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={false}
        zoomOnScroll={false}
      >
        <Background gap={28} color="#E5E7EB" />
      </ReactFlow>
    </div>
  );
}
export default ExecutionFlowGraph;
