import { Sparkles, Star, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDatasets } from "../hooks/useDatasets";
import DatasetHeaderCard from "./DatasetHeaderCard";
import DatasetPreview from "./DatasetPreview";
import Header from "./Header";
import LeftSideBar from "./LeftSideBar";
import TabNavigation from "./TabNavigation";

const API_BASE_URL = "http://localhost:3000/api/v1/queries";

const Dashboard = () => {
  const { datasets, uploadDataset } = useDatasets();
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [latestChat, setLatestChat] = useState(null);
  const [previewDataset, setPreviewDataset] = useState(null);
  const [activeTab, setActiveTab] = useState("insights");
  const [feedbackModal, setFeedbackModal] = useState(null);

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
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    await uploadDataset(file);
    setIsUploading(false);
  };

  useEffect(() => {
    const intervalId = setInterval(
      async () => {
        try {
          await fetch(`${import.meta.env.VITE_API_URL}/auth/refresh`, {
            credentials: "include",
          });
        } catch (error) {
          console.error("Token refresh failed", error);
        }
      },
      25 * 60 * 1000,
    );

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/10 to-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400/10 to-pink-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute -bottom-40 right-1/3 w-80 h-80 bg-gradient-to-br from-cyan-400/10 to-blue-500/10 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Header */}
      <Header isUploading={isUploading} handleFileUpload={handleFileUpload} />

      <div className="relative max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Dataset List */}
          <LeftSideBar
            datasets={datasets}
            selectedDataset={selectedDataset}
            setSelectedDataset={setSelectedDataset}
            setPreviewDataset={setPreviewDataset}
            setActiveTab={setActiveTab}
            setLatestChat={setLatestChat}
          />

          {/* Main Content Area */}
          {!previewDataset ? (
            <div className="col-span-12 lg:col-span-9 space-y-6">
              {selectedDataset ? (
                <>
                  {/* Dataset Header Card */}
                  <DatasetHeaderCard selectedDataset={selectedDataset} />

                  {/* Tab Navigation */}
                  <TabNavigation
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    selectedDataset={selectedDataset}
                    setLatestChat={setLatestChat}
                    latestChat={latestChat}
                    setFeedbackModal={setFeedbackModal}
                  />
                </>
              ) : (
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg shadow-gray-200/40 p-16 text-center">
                  {/* Empty state with gradient icon */}
                  <div className="mb-6 inline-block">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 rounded-full blur-2xl" />
                      <div className="relative w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200 flex items-center justify-center">
                        <Upload className="w-12 h-12 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {datasets.length > 0
                      ? "Select a dataset"
                      : "Start your journey"}
                  </h3>
                  <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
                    {datasets.length > 0
                      ? "Choose a dataset from the sidebar to unlock powerful insights and analytics"
                      : "Upload your first CSV file to begin analyzing your data with AI-powered tools"}
                  </p>

                  {datasets.length === 0 && (
                    <label className="cursor-pointer inline-block group">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="relative inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-xl hover:shadow-blue-500/25 transition-all duration-300 font-semibold overflow-hidden">
                        {/* Shine effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                        <Upload className="w-5 h-5 relative z-10" />
                        <span className="relative z-10">Upload CSV File</span>
                        <Sparkles className="w-4 h-4 relative z-10 animate-pulse" />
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl shadow-black/20 animate-in zoom-in-95 duration-200">
            {/* Modal header with gradient */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10" />
              <div className="relative px-6 py-5 flex items-center justify-between border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg">
                    <Star className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Rate this result
                  </h3>
                </div>
                <button
                  onClick={() => setFeedbackModal(null)}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal body */}
            <div className="p-6">
              <FeedbackForm
                onSubmit={(rating, feedback) =>
                  handleSubmitFeedback(feedbackModal.id, rating, feedback)
                }
                onCancel={() => setFeedbackModal(null)}
              />
            </div>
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
  const [hoveredStar, setHoveredStar] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(rating, feedback);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          How helpful was this result?
        </label>
        <div className="flex gap-3 justify-center">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(0)}
              className="transition-all duration-200 hover:scale-125 active:scale-110"
            >
              <Star
                className={`w-10 h-10 transition-colors ${
                  star <= (hoveredStar || rating)
                    ? "fill-amber-400 text-amber-400 drop-shadow-md"
                    : "text-gray-300 hover:text-gray-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Additional feedback{" "}
          <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
          placeholder="What could be improved? Share your thoughts..."
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-xl transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={rating === 0}
          className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transition-all duration-300"
        >
          Submit Feedback
        </button>
      </div>
    </form>
  );
};

export default Dashboard;
