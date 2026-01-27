function HistoryItem({ item, isActive, onClick }) {
  const statusDot = {
    completed: "bg-emerald-500",
    running: "bg-amber-400 animate-pulse",
    error: "bg-red-500",
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl px-3 py-3 transition
        ${isActive ? "bg-blue-50 border border-blue-200" : "hover:bg-gray-50"}
      `}
    >
      <div className="flex items-start gap-2">
        <span
          className={`mt-1 h-2 w-2 rounded-full ${statusDot[item.success ? "completed" : item.executionTime ? "running" : "error"]}`}
        />

        <div className="flex-1">
          <div className="text-sm font-medium text-gray-900 line-clamp-2">
            {item.query}
          </div>

          <div className="mt-1 text-xs text-gray-500 line-clamp-1">
            {item.summary}
          </div>

          <div className="mt-1 text-[11px] text-gray-400">{item.timestamp}</div>
        </div>
      </div>
    </button>
  );
}
export default HistoryItem;
