import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Lightbulb,
  Loader2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { useChat } from "../hooks/useChats";
import { useInsights } from "../hooks/useInsights";
import InsightChart from "./InsightChart";
import { ResultCard } from "./ResultCard";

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
  const [copiedId, setCopiedId] = useState(null);

  const { insights } = useInsights(selectedDataset?.id);

  const {
    askQuery,
    suggestions,
    chatHistory,
    loadingHistory,
    loadingSuggestions,
  } = useChat(selectedDataset?.id);

  const API_BASE_URL = `${import.meta.env.VITE_API_URL}/queries`;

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

  const handleCopySQL = (sql, id) => {
    navigator.clipboard.writeText(sql);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatExecutionTime = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const secondaryDimension =
    insights?.find((i) => i.insight_type === "multi_dimensional")?.metadata
      ?.stackBy ?? null;

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg shadow-gray-200/40 overflow-hidden">
      {/* Modern Tab Bar with Sliding Indicator */}
      <div className="relative border-b border-gray-200/60">
        <div className="flex px-6 gap-2">
          <TabButton
            active={activeTab === "insights"}
            onClick={() => setActiveTab("insights")}
            icon={<TrendingUp className="w-4 h-4" />}
            label="Auto Insights"
          />
          <TabButton
            active={activeTab === "chat"}
            onClick={() => setActiveTab("chat")}
            icon={<MessageSquare className="w-4 h-4" />}
            label="Ask Questions"
          />
          <TabButton
            active={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            icon={<Clock className="w-4 h-4" />}
            label="Query History"
            badge={chatHistory.length}
          />
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {/* Insights Tab */}
        {activeTab === "insights" && (
          <div className="space-y-6">
            <InsightChart
              insights={insights}
              datasetId={selectedDataset?.id}
              secondaryDimension={secondaryDimension}
            />

            {insights && insights.length === 0 && (
              <div className="text-center py-16">
                <div className="inline-block p-4 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200 mb-4">
                  <TrendingUp className="w-16 h-16 text-gray-400" />
                </div>
                <p className="font-semibold text-gray-900 mb-2">
                  No insights yet
                </p>
                <p className="text-sm text-gray-500">
                  Insights will be generated automatically
                </p>
              </div>
            )}
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <div className="space-y-6">
            {/* Suggested Questions */}
            {!loadingSuggestions && suggestions.length > 0 && (
              <div className="relative overflow-hidden rounded-xl border border-amber-200/60 bg-gradient-to-br from-amber-50 via-orange-50/50 to-yellow-50">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-300/20 to-orange-400/20 rounded-full blur-2xl" />
                <div className="relative p-5">
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500">
                      <Lightbulb className="w-4 h-4 text-white" />
                    </div>
                    Suggested Questions
                  </h4>
                  <div className="space-y-4">
                    {suggestions.map((category, idx) => (
                      <div key={idx}>
                        <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2.5">
                          {category.category}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {category.queries.map((query, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() => setChatQuery(query)}
                              className="group text-xs px-3.5 py-2 bg-white/80 backdrop-blur-sm border border-amber-200 text-gray-700 rounded-lg hover:bg-amber-50 hover:border-amber-300 hover:shadow-md transition-all duration-200 font-medium"
                            >
                              {query}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Query Input */}
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={chatQuery}
                  onChange={(e) => setChatQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleQuery()}
                  placeholder="Ask anything about your data..."
                  className="w-full px-5 py-4 pr-32 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:shadow-md transition-all text-gray-900 placeholder:text-gray-400"
                  disabled={isQuerying}
                />
                <button
                  onClick={handleQuery}
                  disabled={isQuerying || !chatQuery.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transition-all duration-300 flex items-center gap-2 font-semibold text-sm"
                >
                  {isQuerying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing
                    </>
                  ) : (
                    <>
                      Ask
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Latest Result */}
            {latestChat && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-gray-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Latest Result
                  </h4>
                  <button
                    onClick={() => setFeedbackModal(latestChat)}
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Rate this
                  </button>
                </div>
                <ResultCard result={latestChat} />
              </div>
            )}

            {/* Empty State */}
            {!latestChat && (
              <div className="text-center py-16">
                <div className="inline-block p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 mb-4">
                  <MessageSquare className="w-16 h-16 text-blue-400" />
                </div>
                <p className="font-semibold text-gray-900 mb-2">
                  Ask your first question
                </p>
                <p className="text-sm text-gray-500">
                  Try the suggestions above or ask anything
                </p>
              </div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="space-y-4">
            {loadingHistory ? (
              <div className="text-center py-16">
                <Loader2 className="w-10 h-10 animate-spin mx-auto text-blue-600 mb-4" />
                <p className="text-sm text-gray-500">Loading history...</p>
              </div>
            ) : chatHistory.length > 0 ? (
              chatHistory.map((item) => (
                <div
                  key={item.id}
                  className="group bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-100/50 transition-all duration-300"
                >
                  {/* Query Header */}
                  <div className="p-5 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 leading-relaxed mb-3">
                        {item.query}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 text-xs rounded-full font-bold border ${
                            item.response?.success === "success"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          {item.response?.success === "success" ? (
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                          ) : null}
                          {item.response?.success}
                        </span>
                        {item.response?.chartType && (
                          <span className="px-2.5 py-1 text-xs rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                            {item.response.chartType}
                          </span>
                        )}
                        {item.response?.cached && (
                          <span className="px-2 py-1 text-xs rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                            ⚡ Cached
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRerunQuery(item.id)}
                      disabled={isQuerying}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all disabled:opacity-50 border border-blue-200"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-run
                    </button>
                  </div>

                  {/* Stats Grid */}
                  <div className="px-5 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <StatItem
                      icon={<Clock className="w-3.5 h-3.5" />}
                      label="Time"
                      value={formatExecutionTime(item.response?.executionTime)}
                    />
                    <StatItem
                      label="Rows"
                      value={item.response?.rowCount ?? 0}
                    />
                    <StatItem
                      label="SQL"
                      value={item.response?.sql ? "Generated" : "—"}
                    />
                    <div className="text-xs text-gray-500">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                  </div>

                  {/* SQL Code Block */}
                  {item.response?.sql && (
                    <div className="border-t border-gray-100 px-5 py-4 bg-gradient-to-br from-gray-50 to-gray-100/50">
                      <details className="group/details">
                        <summary className="cursor-pointer text-xs font-semibold text-gray-700 hover:text-gray-900 mb-2 flex items-center gap-2">
                          <span>View SQL Query</span>
                          <ChevronRight className="w-3 h-3 transition-transform group-open/details:rotate-90" />
                        </summary>
                        <div className="relative mt-3 rounded-xl border border-gray-800 bg-gray-950 overflow-hidden">
                          <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-400 bg-gray-900 border-b border-gray-800">
                            <span className="font-mono">
                              generated_query.sql
                            </span>
                            <button
                              onClick={() =>
                                handleCopySQL(item.response.sql, item.id)
                              }
                              className="flex items-center gap-1.5 hover:text-white transition-colors"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">
                                    Copied!
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                          <code className="block max-h-48 overflow-auto whitespace-pre text-xs font-mono text-gray-100 p-4 leading-relaxed">
                            {item.response.sql}
                          </code>
                        </div>
                      </details>
                    </div>
                  )}

                  {/* Summary */}
                  {item.response?.summary && (
                    <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-700 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 rounded-b-xl">
                      <span className="font-bold text-gray-900">Summary: </span>
                      {item.response.summary}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-16">
                <div className="inline-block p-4 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200 mb-4">
                  <Clock className="w-16 h-16 text-gray-400" />
                </div>
                <p className="font-semibold text-gray-900 mb-2">
                  No queries yet
                </p>
                <p className="text-sm text-gray-500">
                  Your query history will appear here
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Tab Button Component
const TabButton = ({ active, onClick, icon, label, badge }) => (
  <button
    onClick={onClick}
    className={`relative py-4 px-5 font-semibold text-sm transition-all duration-300 ${
      active ? "text-blue-600" : "text-gray-500 hover:text-gray-700"
    }`}
  >
    <div className="flex items-center gap-2">
      {icon}
      {label}
      {badge > 0 && (
        <span className="ml-1 px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-600 rounded-full border border-blue-200">
          {badge}
        </span>
      )}
    </div>
    {active && (
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full" />
    )}
  </button>
);

// Stat Item Component
const StatItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-2 text-xs">
    {icon && <span className="text-gray-500">{icon}</span>}
    <span className="text-gray-600">
      {label && `${label}: `}
      <span className="font-bold text-gray-900">{value}</span>
    </span>
  </div>
);

export default TabNavigation;
