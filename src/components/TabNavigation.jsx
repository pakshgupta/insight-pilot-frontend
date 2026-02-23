import {
  ChevronRight,
  Clock,
  Lightbulb,
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { useChat } from "../hooks/useChats";
import { useInsights } from "../hooks/useInsights";
import InsightChart from "./InsightChart";
import { ResultCard } from "./ResultCard";
import SavedInsights from "./SavedInsights";

const TabNavigation = ({
  activeTab,
  setActiveTab,
  selectedDataset,
  setLatestChat,
  latestChat,
  setFeedbackModal,
}) => {
  const [isQuerying, setIsQuerying] = useState(false);
  const [chatQuery, setChatQuery] = useState("");

  const { insights } = useInsights(selectedDataset?.id);

  const {
    askQuery,
    suggestions,
    chatHistory,
    loadingHistory,
    loadingSuggestions,
  } = useChat(selectedDataset?.id);

  const handleQuery = async () => {
    if (!chatQuery.trim() || !selectedDataset) return;

    setIsQuerying(true);
    try {
      const response = await askQuery(chatQuery);
      if (response) {
        setLatestChat(response);
      }
      setChatQuery("");
    } catch (error) {
      console.error("Query failed:", error);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleRerunQuery = async (queryId) => {
    setIsQuerying(true);
    try {
      const response = await fetch(`${API_BASE_URL}/rerun/${queryId}`, {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setLatestChat(data);
        setActiveTab("chat");
      }
    } catch (error) {
      console.error("Failed to rerun query:", error);
    } finally {
      setIsQuerying(false);
    }
  };

  const formatExecutionTime = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const API_BASE_URL = `${import.meta.env.VITE_API_URL}/queries`;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="border-b border-gray-200 px-6">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab("insights")}
            className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "insights"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Auto Insights
            </div>
          </button>
          <button
            onClick={() => setActiveTab("chat")}
            className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "chat"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Ask Questions
            </div>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "history"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Query History
              {chatHistory.length > 0 && (
                <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                  {chatHistory.length}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => setActiveTab("save-insights")}
            className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
              activeTab === "save_insights"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Saved Insights
            </div>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* Insights Tab */}
        {activeTab === "insights" && (
          <div className="space-y-4">
            <InsightChart insights={insights} />

            {insights && insights.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No insights generated yet</p>
                <p className="text-sm mt-1">
                  Insights will appear here automatically
                </p>
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <div className="space-y-6">
            {/* Suggestions Panel */}
            {!loadingSuggestions && suggestions.length > 0 && (
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border border-amber-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  Suggested Questions
                </h4>
                <div className="space-y-3">
                  {suggestions.map((category, idx) => (
                    <div key={idx}>
                      <p className="text-xs font-semibold text-gray-600 mb-2">
                        {category.category}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {category.queries.map((query, qIdx) => (
                          <button
                            key={qIdx}
                            onClick={() => setChatQuery(query)}
                            className="text-xs px-3 py-1.5 bg-white border border-amber-300 text-gray-700 rounded-full hover:bg-amber-50 hover:shadow-sm transition-all"
                          >
                            {query}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Input */}
            <div className="space-y-3">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleQuery()}
                  placeholder="Ask a question about your data..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isQuerying}
                />
                <button
                  onClick={handleQuery}
                  disabled={isQuerying || !chatQuery.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-2 font-medium"
                >
                  {isQuerying ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-5 h-5" />
                      Ask
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Latest Result */}
            {latestChat && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">Latest Result</h4>
                  <button
                    onClick={() => setFeedbackModal(latestChat)}
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Star className="w-3 h-3" />
                    Rate this result
                  </button>
                </div>
                <ResultCard result={latestChat} />
              </div>
            )}

            {!latestChat && (
              <div className="text-center py-12 text-gray-500">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">Ask your first question</p>
                <p className="text-sm mt-1">
                  Try the suggestions above or type your own query
                </p>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="space-y-3">
            {loadingHistory ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
              </div>
            ) : chatHistory.length > 0 ? (
              chatHistory.map((item) => (
                <div
                  key={item.id}
                  className="group bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all"
                >
                  {/* HEADER */}
                  <div className="p-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Query */}
                      <p className="text-sm font-semibold text-gray-900 leading-snug">
                        {item.query}
                      </p>

                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                            item.response?.success === "success"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.response?.success}
                        </span>

                        {item.response?.chartType && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700">
                            {item.response.chartType}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Re-run */}
                    <button
                      onClick={() => handleRerunQuery(item.id)}
                      disabled={isQuerying}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-run
                    </button>
                  </div>

                  {/* META INFO */}
                  <div className="px-4 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatExecutionTime(item.response?.executionTime)}
                    </div>

                    <div>
                      Rows:{" "}
                      <span className="font-medium text-gray-800">
                        {item.response?.rowCount ?? 0}
                      </span>
                    </div>

                    <div>
                      SQL:{" "}
                      <span className="font-medium text-gray-800">
                        {item.response?.sql ? "Generated" : "—"}
                      </span>
                    </div>

                    <div className="text-gray-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>

                  {item.response?.sql && (
                    <details className="px-4 pb-4">
                      {/* <summary className="hidden" /> */}
                      {/* trigger already above */}
                      <div className="relative mt-2 rounded-lg border border-gray-800 bg-gray-950">
                        {/* Header */}
                        <div className="flex items-center justify-between px-3 py-1.5 text-[11px] text-gray-400 bg-gray-900">
                          <span className="font-mono">generated_query.sql</span>

                          <button
                            onClick={() =>
                              navigator.clipboard.writeText(item.response.sql)
                            }
                            className="hover:text-white transition"
                          >
                            Copy
                          </button>
                        </div>

                        {/* Code */}
                        <code className="block max-h-40 overflow-auto whitespace-pre text-xs font-mono text-gray-100 p-3 leading-relaxed">
                          {item.response.sql}
                        </code>
                      </div>
                    </details>
                  )}

                  {/* SUMMARY (Optional but 🔥) */}
                  {item.response?.summary && (
                    <div className="border-t border-gray-100 px-4 py-3 text-sm text-gray-700 bg-gray-50 rounded-b-xl">
                      <span className="font-medium text-gray-900">
                        Summary:
                      </span>{" "}
                      {item.response.summary}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="font-medium">No query history yet</p>
                <p className="text-sm mt-1">Your queries will appear here</p>
              </div>
            )}
          </div>
        )}
        {activeTab === "save-insights" && (
          <div className="space-y-3">
            <SavedInsights />
          </div>
        )}
      </div>
    </div>
  );
};

export default TabNavigation;
