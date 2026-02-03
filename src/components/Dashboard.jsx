// import {
//   BarChart3,
//   ChevronRight,
//   Database,
//   Loader2,
//   MessageSquare,
//   TrendingUp,
//   Upload,
// } from "lucide-react";
// import { useState } from "react";
// import { useNavigate } from "react-router";
// import { useChat } from "../hooks/useChats";
// import { useDatasets } from "../hooks/useDatasets";
// import { useInsights } from "../hooks/useInsights";
// import DatasetPreview from "./DatasetPreview";
// import InsightChart from "./InsightChart";
// import { ResultCard } from "./ResultCard";

// // Mock API calls - Replace with your actual API
// const API_BASE_URL = "http://localhost:3000/api";

// const Dashboard = () => {
//   // const [datasets, setDatasets] = useState([]);
//   const { datasets, uploadDataset } = useDatasets();
//   const [selectedDataset, setSelectedDataset] = useState(null);
//   const { insights } = useInsights(selectedDataset?.id);
//   // const { chatHistory, askQuery } = useChat(selectedDataset?.datasetId);
//   const { askQuery } = useChat(selectedDataset?.id);
//   const [isUploading] = useState(false);
//   const [chatQuery, setChatQuery] = useState("");
//   const [latestChat, setLatestChat] = useState(null);
//   const [isQuerying, setIsQuerying] = useState(false);
//   const [previewDataset, setPreviewDataset] = useState(null);

//   const navigate = useNavigate();

//   const handleQuery = async () => {
//     if (!chatQuery.trim() || !selectedDataset) return;

//     setIsQuerying(true);
//     try {
//       const response = await askQuery(chatQuery);
//       if (response) {
//         setLatestChat(response);
//       }
//       setChatQuery("");
//     } catch (error) {
//       console.error("Query failed:", error);
//     } finally {
//       setIsQuerying(false);
//     }
//   };

//   const handlePreview = (datasetId, datasetName) => {
//     setPreviewDataset({ id: datasetId, name: datasetName });
//   };

//   const hanldeSelectedDataset = (dataset) => {
//     setSelectedDataset(dataset);
//     setPreviewDataset(null);
//   };

//   const handleFileUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     await uploadDataset(file);
//   };

//   const handleLogin = () => {
//     navigate("/login");
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <div className="bg-white border-b border-gray-200">
//         <div className="max-w-7xl mx-auto px-6 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <BarChart3 className="w-8 h-8 text-blue-600" />
//               <h1 className="text-2xl font-bold text-gray-900">InsightPilot</h1>
//             </div>

//             <label className="cursor-pointer">
//               <input
//                 type="file"
//                 accept=".csv"
//                 onChange={(e) => handleFileUpload(e)}
//                 className="hidden"
//                 disabled={isUploading}
//               />
//               <div className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//                 {isUploading ? (
//                   <Loader2 className="w-5 h-5 animate-spin" />
//                 ) : (
//                   <Upload className="w-5 h-5" />
//                 )}
//                 <span>{isUploading ? "Uploading..." : "Upload CSV"}</span>
//               </div>
//             </label>

//             <span onClick={handleLogin}>Login</span>
//           </div>
//         </div>
//       </div>

//       {}
//       <div className="max-w-7xl mx-auto px-6 py-6">
//         <div className="grid grid-row-12 gap-6">
//           {/* Sidebar - Dataset List */}
//           <div className="row-span-3 space-y-4">
//             <div className="bg-white rounded-lg border border-gray-200 p-4">
//               <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                 <Database className="w-5 h-5" />
//                 Your Datasets
//               </h2>

//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//                 {datasets.map((dataset) => (
//                   <div
//                     key={dataset.id}
//                     className={`p-4 rounded-lg border transition-all ${
//                       selectedDataset?.id === dataset.id
//                         ? "border-blue-500 bg-blue-50"
//                         : "border-gray-200 hover:border-gray-300"
//                     }`}
//                   >
//                     {/* Dataset Info */}
//                     <div className="font-medium text-gray-900 truncate">
//                       {dataset.name}
//                     </div>

//                     <div className="text-sm text-gray-500 mt-1">
//                       {dataset.rowCount?.toLocaleString()} rows
//                     </div>

//                     <div className="flex items-center gap-2 mt-2">
//                       <span
//                         className={`text-xs px-2 py-1 rounded ${
//                           dataset.status === "ready"
//                             ? "bg-green-100 text-green-700"
//                             : "bg-yellow-100 text-yellow-700"
//                         }`}
//                       >
//                         {dataset.status}
//                       </span>

//                       {dataset.datasetType && (
//                         <span className="text-xs text-gray-500">
//                           {dataset.datasetType}
//                         </span>
//                       )}
//                     </div>

//                     {/* Buttons (BLOCK LEVEL) */}
//                     <button
//                       onClick={() => hanldeSelectedDataset(dataset)}
//                       className="w-full mt-4 p-2 text-sm rounded-md border border-gray-300
//                    hover:bg-gray-100 transition"
//                     >
//                       Select Dataset
//                     </button>

//                     <button
//                       onClick={() => handlePreview(dataset.id, dataset.name)}
//                       className="w-full mt-2 p-2 text-sm rounded-md border border-gray-300
//                    hover:bg-gray-100 transition"
//                     >
//                       Preview
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>

//           {/* Main Content */}
//           {!previewDataset ? (
//             <div className="row-span-9 space-y-6">
//               {selectedDataset && (
//                 <>
//                   {/* Dataset Header */}
//                   <div className="bg-white rounded-lg border border-gray-200 p-6">
//                     <h2 className="text-xl font-bold text-gray-900 mb-2">
//                       {selectedDataset.name}
//                     </h2>
//                     <div className="flex items-center gap-6 text-sm text-gray-600">
//                       <div>
//                         <span className="font-medium">Rows:</span>{" "}
//                         {selectedDataset.rowCount?.toLocaleString()}
//                       </div>
//                       <div>
//                         <span className="font-medium">Columns:</span>{" "}
//                         {selectedDataset.columnCount}
//                       </div>
//                       {selectedDataset.primaryMetric && (
//                         <div>
//                           <span className="font-medium">Primary Metric:</span>{" "}
//                           {selectedDataset.primaryMetric}
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* Auto-Generated Insights */}
//                   <div>
//                     <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
//                       <TrendingUp className="w-5 h-5" />
//                       Auto-Generated Insights
//                     </h3>

//                     <div className="grid grid-cols-1 gap-4">
//                       {/* {insights.map((insight) => (
//                       <div
//                         key={insight.id}
//                         className="bg-white rounded-lg border border-gray-200 overflow-hidden"
//                       >

//                         <InsightChart insights={insight} />
//                       </div>
//                     ))} */}
//                       <InsightChart insights={insights} />
//                     </div>
//                   </div>

//                   {/* Chat Interface */}
//                   <div className="bg-white rounded-lg border border-gray-200">
//                     <div className="p-4 border-b border-gray-200">
//                       <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
//                         <MessageSquare className="w-5 h-5" />
//                         Ask Questions
//                       </h3>
//                     </div>

//                     {/* Chat History */}
//                     {/* <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
//                       {chatHistory.length === 0 ? (
//                         <div className="text-center py-8 text-gray-500">
//                           Ask a question about your data to get started
//                         </div>
//                       ) : (
//                         chatHistory.map((chat) => (
//                           // <div key={chat.id} className="space-y-3">
//                           //   <div className="flex justify-end">
//                           //     <div className="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-md">
//                           //       {chat.query}
//                           //     </div>
//                           //   </div>
//                           //   <div className="flex justify-start">
//                           //     <div className="bg-gray-100 px-4 py-2 rounded-lg max-w-2xl">
//                           //       <p className="text-gray-900 mb-3">
//                           //         {chat.response.summary}
//                           //       </p>
//                           //       {chat.response.data && (
//                           //         <div className="bg-white rounded p-3 border border-gray-200">
//                           //           {renderChart({
//                           //             chartType: chat.response.chartType,
//                           //             data: chat.response.data,
//                           //           })}
//                           //         </div>
//                           //       )}
//                           //     </div>
//                           //   </div>
//                           // </div>
//                           <ChatHistory
//                             item={chat}
//                             onSelect={chat.id}
//                             activeId={chat.id}
//                           />
//                         ))
//                       )}
//                     </div> */}

//                     {/* Chat Input */}
//                     <div className="p-4 border-t border-gray-200">
//                       <div className="flex gap-3">
//                         <input
//                           type="text"
//                           value={chatQuery}
//                           onChange={(e) => setChatQuery(e.target.value)}
//                           onKeyPress={(e) => e.key === "Enter" && handleQuery()}
//                           placeholder="Ask a question... (e.g., 'Show revenue trend for last 7 days')"
//                           className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//                           disabled={isQuerying}
//                         />
//                         <button
//                           onClick={handleQuery}
//                           disabled={isQuerying || !chatQuery.trim()}
//                           className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
//                         >
//                           {isQuerying ? (
//                             <>
//                               <Loader2 className="w-5 h-5 animate-spin" />
//                               Processing...
//                             </>
//                           ) : (
//                             <>
//                               <ChevronRight className="w-5 h-5" />
//                               Ask
//                             </>
//                           )}
//                         </button>
//                       </div>

//                       {/* Quick Suggestions */}
//                       <div className="mt-3 flex flex-wrap gap-2">
//                         {[
//                           "Show revenue trend for last 7 days",
//                           "Top 10 products",
//                           "Total sales this month",
//                         ].map((suggestion) => (
//                           <button
//                             key={suggestion}
//                             onClick={() => setChatQuery(suggestion)}
//                             className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
//                           >
//                             {suggestion}
//                           </button>
//                         ))}
//                       </div>
//                     </div>
//                     {latestChat && <ResultCard result={latestChat} />}
//                   </div>
//                 </>
//               )}

//               {!selectedDataset && datasets.length === 0 && (
//                 <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
//                   <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                   <h3 className="text-lg font-semibold text-gray-900 mb-2">
//                     No datasets yet
//                   </h3>
//                   <p className="text-gray-600 mb-6">
//                     Upload your first CSV to start analyzing your data
//                   </p>
//                   <label className="cursor-pointer inline-block">
//                     <input
//                       type="file"
//                       accept=".csv"
//                       onChange={(e) => handleFileUpload(e)}
//                       className="hidden"
//                     />
//                     <div className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
//                       Upload CSV File
//                     </div>
//                   </label>
//                 </div>
//               )}
//             </div>
//           ) : (
//             <DatasetPreview
//               datasetId={previewDataset.id}
//               datasetName={previewDataset.name}
//             />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;

import {
  BarChart3,
  ChevronRight,
  Clock,
  Database,
  Lightbulb,
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useChat } from "../hooks/useChats";
import { useDatasets } from "../hooks/useDatasets";
import { useInsights } from "../hooks/useInsights";
import DatasetPreview from "./DatasetPreview";
import InsightChart from "./InsightChart";
import { ResultCard } from "./ResultCard";

const API_BASE_URL = "http://localhost:3000/api/v1/queries";

const Dashboard = () => {
  const { datasets, uploadDataset } = useDatasets();
  const [selectedDataset, setSelectedDataset] = useState(null);
  const { insights } = useInsights(selectedDataset?.id);
  const { askQuery } = useChat(selectedDataset?.id);
  const [isUploading, setIsUploading] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [latestChat, setLatestChat] = useState(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [previewDataset, setPreviewDataset] = useState(null);

  // New state for additional features
  const [activeTab, setActiveTab] = useState("insights"); // insights, chat, history
  const [queryHistory, setQueryHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);

  const navigate = useNavigate();

  // Fetch query history when dataset changes
  useEffect(() => {
    if (selectedDataset?.id) {
      fetchQueryHistory(selectedDataset.id);
      fetchSuggestions(selectedDataset.id);
    }
  }, [selectedDataset]);

  const fetchQueryHistory = async (datasetId) => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`${API_BASE_URL}/history/${datasetId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setQueryHistory(data.history);
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchSuggestions = async (datasetId) => {
    setLoadingSuggestions(true);
    try {
      const response = await fetch(`${API_BASE_URL}/suggestions/${datasetId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleRerunQuery = async (queryId) => {
    setIsQuerying(true);
    try {
      const response = await fetch(`${API_BASE_URL}/rerun/${queryId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setLatestChat(data);
        setActiveTab("chat");
        fetchQueryHistory(selectedDataset.id);
      }
    } catch (error) {
      console.error("Failed to rerun query:", error);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleSubmitFeedback = async (queryId, rating, feedback) => {
    try {
      await fetch(`${API_BASE_URL}/feedback/${queryId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        credentials: "include",
        body: JSON.stringify({ rating, feedback }),
      });
      setFeedbackModal(null);
      fetchQueryHistory(selectedDataset.id);
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const handleQuery = async () => {
    if (!chatQuery.trim() || !selectedDataset) return;

    setIsQuerying(true);
    try {
      const response = await askQuery(chatQuery);
      if (response) {
        setLatestChat(response);
        fetchQueryHistory(selectedDataset.id);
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

  const handleSelectedDataset = (dataset) => {
    setSelectedDataset(dataset);
    setPreviewDataset(null);
    setActiveTab("insights");
    setLatestChat(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    await uploadDataset(file);
    setIsUploading(false);
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const formatExecutionTime = (ms) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  InsightPilot
                </h1>
                <p className="text-xs text-gray-500">AI-Powered Analytics</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
                <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 hover:scale-105">
                  {isUploading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                  <span className="font-medium">
                    {isUploading ? "Uploading..." : "Upload CSV"}
                  </span>
                </div>
              </label>

              <button
                onClick={handleLogin}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                Login
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Dataset List */}
          <div className="col-span-12 lg:col-span-3 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" />
                Your Datasets
              </h2>

              <div className="space-y-3 max-h-[calc(100vh-240px)] overflow-y-auto">
                {datasets.map((dataset) => (
                  <div
                    key={dataset.id}
                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                      selectedDataset?.id === dataset.id
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }`}
                    onClick={() => handleSelectedDataset(dataset)}
                  >
                    <div className="font-medium text-gray-900 truncate text-sm">
                      {dataset.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {dataset.rowCount?.toLocaleString()} rows
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          dataset.status === "ready"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {dataset.status}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreview(dataset.id, dataset.name);
                      }}
                      className="w-full mt-2 py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      Preview Data
                    </button>
                  </div>
                ))}

                {datasets.length === 0 && (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    <Upload className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                    <p>No datasets yet</p>
                    <p className="text-xs mt-1">Upload a CSV to start</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          {!previewDataset ? (
            <div className="col-span-12 lg:col-span-9 space-y-4">
              {selectedDataset ? (
                <>
                  {/* Dataset Header Card */}
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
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
                              <span className="font-medium">
                                Primary Metric:
                              </span>{" "}
                              {selectedDataset.primaryMetric}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tab Navigation */}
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
                            {queryHistory.length > 0 && (
                              <span className="bg-blue-100 text-blue-600 text-xs px-2 py-0.5 rounded-full">
                                {queryHistory.length}
                              </span>
                            )}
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
                              <p className="font-medium">
                                No insights generated yet
                              </p>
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
                                onKeyPress={(e) =>
                                  e.key === "Enter" && handleQuery()
                                }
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
                                <h4 className="font-semibold text-gray-900">
                                  Latest Result
                                </h4>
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
                              <p className="font-medium">
                                Ask your first question
                              </p>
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
                          ) : queryHistory.length > 0 ? (
                            queryHistory.map((item) => (
                              <div
                                key={item.id}
                                className="bg-gray-50 rounded-lg p-4 border border-gray-200 hover:border-gray-300 transition-colors"
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 mb-1">
                                      {item.natural_language_query}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {formatExecutionTime(
                                          item.execution_time_ms,
                                        )}
                                      </span>
                                      <span>{item.rows_returned} rows</span>
                                      <span
                                        className={`px-2 py-0.5 rounded ${
                                          item.execution_status === "success"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                        }`}
                                      >
                                        {item.execution_status}
                                      </span>
                                      {item.chart_type && (
                                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                          {item.chart_type}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">
                                      {new Date(
                                        item.created_at,
                                      ).toLocaleString()}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleRerunQuery(item.id)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap"
                                    disabled={isQuerying}
                                  >
                                    <RefreshCw className="w-3 h-3" />
                                    Re-run
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-12 text-gray-500">
                              <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                              <p className="font-medium">
                                No query history yet
                              </p>
                              <p className="text-sm mt-1">
                                Your queries will appear here
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
                  <Upload className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No dataset selected
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {datasets.length > 0
                      ? "Select a dataset from the sidebar to start analyzing"
                      : "Upload your first CSV to start analyzing your data"}
                  </p>
                  {datasets.length === 0 && (
                    <label className="cursor-pointer inline-block">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 font-medium">
                        Upload CSV File
                      </div>
                    </label>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="col-span-12 lg:col-span-9">
              <DatasetPreview
                datasetId={previewDataset.id}
                datasetName={previewDataset.name}
              />
            </div>
          )}
        </div>
      </div>

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Rate this result
              </h3>
              <button
                onClick={() => setFeedbackModal(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FeedbackForm
              onSubmit={(rating, feedback) =>
                handleSubmitFeedback(feedbackModal.id, rating, feedback)
              }
              onCancel={() => setFeedbackModal(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Feedback Form Component
const FeedbackForm = ({ onSubmit, onCancel }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(rating, feedback);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          How helpful was this result?
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= rating
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Additional feedback (optional)
        </label>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="What could be improved?"
        />
      </div>
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={rating === 0}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Submit Feedback
        </button>
      </div>
    </form>
  );
};

export default Dashboard;
