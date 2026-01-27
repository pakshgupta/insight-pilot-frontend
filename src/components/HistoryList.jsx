import HistoryItem from "./HistoryItem";

function HistoryList({ items, onSelect, activeId }) {
  return (
    <div className="flex-1 overflow-y-auto p-2 space-y-1">
      {items.map((item) => (
        <HistoryItem
          key={item.id}
          item={item}
          isActive={item.id === activeId}
          onClick={() => onSelect(item.id)}
        />
      ))}
    </div>
  );
}
export default HistoryList;
