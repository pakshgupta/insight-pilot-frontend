export function buildFlowGraph(executionFlow) {
  const map = new Map();

  executionFlow.forEach((step) => {
    if (!map.has(step.nodeName)) {
      map.set(step.nodeName, {
        id: step.nodeName,
        label: step.nodeName,
        status: "pending",
        startTime: null,
        endTime: null,
        details: {},
      });
    }

    const node = map.get(step.nodeName);

    if (step.status === "start") {
      node.status = "running";
      node.startTime = step.timestamp;
    }

    if (step.status === "success") {
      node.status = "completed";
      node.endTime = step.timestamp;
      node.details = step.details;
    }

    if (step.status === "decision" && step.details?.hasError) {
      node.status = "error";
    }
  });

  return Array.from(map.values());
}
