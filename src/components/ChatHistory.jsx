import ChatHeader from "./ChatHeader";
import HistoryList from "./HistoryList";

function ChatHistory({ items, onSelect, activeId }) {
  return (
    <div className="w-[320px] h-full border-r bg-white flex flex-col">
      <ChatHeader />
      <HistoryList items={items} onSelect={onSelect} activeId={activeId} />
    </div>
  );
}
export default ChatHistory;
