import {
  BarChart3,
  ChevronRight,
  Database,
  Loader2,
  MessageSquare,
  TrendingUp,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { useChat } from "../hooks/useChats";
import { useDatasets } from "../hooks/useDatasets";
import { useInsights } from "../hooks/useInsights";
import DatasetPreview from "./DatasetPreview";
import InsightChart from "./InsightChart";
import { ResultCard } from "./ResultCard";

// Mock API calls - Replace with your actual API
const API_BASE_URL = "http://localhost:3000/api";

const Dashboard = () => {
  // const [datasets, setDatasets] = useState([]);
  const { datasets, uploadDataset } = useDatasets();
  const [selectedDataset, setSelectedDataset] = useState(null);
  const { insights } = useInsights(selectedDataset?.datasetId);
  // const { chatHistory, askQuery } = useChat(selectedDataset?.datasetId);
  const { askQuery } = useChat(selectedDataset?.datasetId);
  const [isUploading] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [latestChat, setLatestChat] = useState(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [previewDataset, setPreviewDataset] = useState(null);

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

  const handlePreview = (datasetId, datasetName) => {
    setPreviewDataset({ id: datasetId, name: datasetName });
  };

  const hanldeSelectedDataset = (dataset) => {
    setSelectedDataset(dataset);
    setPreviewDataset(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await uploadDataset(file);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">InsightPilot</h1>
            </div>

            <label className="cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={(e) => handleFileUpload(e)}
                className="hidden"
                disabled={isUploading}
              />
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                {isUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
                <span>{isUploading ? "Uploading..." : "Upload CSV"}</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-row-12 gap-6">
          {/* Sidebar - Dataset List */}
          <div className="row-span-3 space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Database className="w-5 h-5" />
                Your Datasets
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {datasets.map((dataset) => (
                  <div
                    key={dataset.id}
                    className={`p-4 rounded-lg border transition-all ${
                      selectedDataset?.id === dataset.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {/* Dataset Info */}
                    <div className="font-medium text-gray-900 truncate">
                      {dataset.name}
                    </div>

                    <div className="text-sm text-gray-500 mt-1">
                      {dataset.rowCount?.toLocaleString()} rows
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          dataset.status === "ready"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {dataset.status}
                      </span>

                      {dataset.datasetType && (
                        <span className="text-xs text-gray-500">
                          {dataset.datasetType}
                        </span>
                      )}
                    </div>

                    {/* Buttons (BLOCK LEVEL) */}
                    <button
                      onClick={() => hanldeSelectedDataset(dataset)}
                      className="w-full mt-4 p-2 text-sm rounded-md border border-gray-300 
                   hover:bg-gray-100 transition"
                    >
                      Select Dataset
                    </button>

                    <button
                      onClick={() =>
                        handlePreview(+dataset.datasetId, dataset.name)
                      }
                      className="w-full mt-2 p-2 text-sm rounded-md border border-gray-300 
                   hover:bg-gray-100 transition"
                    >
                      Preview
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          {!previewDataset ? (
            <div className="row-span-9 space-y-6">
              {selectedDataset && (
                <>
                  {/* Dataset Header */}
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                      {selectedDataset.name}
                    </h2>
                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Rows:</span>{" "}
                        {selectedDataset.rowCount?.toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">Columns:</span>{" "}
                        {selectedDataset.columnCount}
                      </div>
                      {selectedDataset.primaryMetric && (
                        <div>
                          <span className="font-medium">Primary Metric:</span>{" "}
                          {selectedDataset.primaryMetric}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Auto-Generated Insights */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Auto-Generated Insights
                    </h3>

                    <div className="grid grid-cols-1 gap-4">
                      {/* {insights.map((insight) => (
                      <div
                        key={insight.id}
                        className="bg-white rounded-lg border border-gray-200 overflow-hidden"
                      >
                     
                        <InsightChart insights={insight} />
                      </div>
                    ))} */}
                      <InsightChart insights={insights} />
                    </div>
                  </div>

                  {/* Chat Interface */}
                  <div className="bg-white rounded-lg border border-gray-200">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        Ask Questions
                      </h3>
                    </div>

                    {/* Chat History */}
                    {/* <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
                      {chatHistory.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          Ask a question about your data to get started
                        </div>
                      ) : (
                        chatHistory.map((chat) => (
                          // <div key={chat.id} className="space-y-3">
                          //   <div className="flex justify-end">
                          //     <div className="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-md">
                          //       {chat.query}
                          //     </div>
                          //   </div>
                          //   <div className="flex justify-start">
                          //     <div className="bg-gray-100 px-4 py-2 rounded-lg max-w-2xl">
                          //       <p className="text-gray-900 mb-3">
                          //         {chat.response.summary}
                          //       </p>
                          //       {chat.response.data && (
                          //         <div className="bg-white rounded p-3 border border-gray-200">
                          //           {renderChart({
                          //             chartType: chat.response.chartType,
                          //             data: chat.response.data,
                          //           })}
                          //         </div>
                          //       )}
                          //     </div>
                          //   </div>
                          // </div>
                          <ChatHistory
                            item={chat}
                            onSelect={chat.id}
                            activeId={chat.id}
                          />
                        ))
                      )}
                    </div> */}

                    {/* Chat Input */}
                    <div className="p-4 border-t border-gray-200">
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={chatQuery}
                          onChange={(e) => setChatQuery(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && handleQuery()}
                          placeholder="Ask a question... (e.g., 'Show revenue trend for last 7 days')"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={isQuerying}
                        />
                        <button
                          onClick={handleQuery}
                          disabled={isQuerying || !chatQuery.trim()}
                          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                        >
                          {isQuerying ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <ChevronRight className="w-5 h-5" />
                              Ask
                            </>
                          )}
                        </button>
                      </div>

                      {/* Quick Suggestions */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[
                          "Show revenue trend for last 7 days",
                          "Top 10 products",
                          "Total sales this month",
                        ].map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => setChatQuery(suggestion)}
                            className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                    {latestChat && <ResultCard result={latestChat} />}
                  </div>
                </>
              )}

              {!selectedDataset && datasets.length === 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                  <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No datasets yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Upload your first CSV to start analyzing your data
                  </p>
                  <label className="cursor-pointer inline-block">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => handleFileUpload(e)}
                      className="hidden"
                    />
                    <div className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Upload CSV File
                    </div>
                  </label>
                </div>
              )}
            </div>
          ) : (
            <DatasetPreview
              datasetId={previewDataset.id}
              datasetName={previewDataset.name}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
