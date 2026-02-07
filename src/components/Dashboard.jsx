import { Star, Upload, X } from "lucide-react";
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

  // New state for additional features
  const [activeTab, setActiveTab] = useState("insights"); // insights, chat, history

  const [feedbackModal, setFeedbackModal] = useState(null);

  // Fetch query history when dataset changes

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
          await fetch(`${import.meta.env.VITE_API_URL}/user/refresh`, {
            credentials: "include",
          });
        } catch (error) {
          console.error("Token refresh failed", error);
        }
      },
      25 * 60 * 1000,
    );

    return () => clearInterval(intervalId); // cleanup
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Header isUploading={isUploading} handleFileUpload={handleFileUpload} />

      <div className="max-w-7xl mx-auto px-6 py-6">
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
            <div className="col-span-12 lg:col-span-9 space-y-4">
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
