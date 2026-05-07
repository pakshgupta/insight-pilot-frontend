import { Database, Eye, FileSpreadsheet, Upload } from "lucide-react";
import { formatFileSize } from "../utils/helper";

const LeftSideBar = ({
  datasets,
  selectedDataset,
  setSelectedDataset,
  setPreviewDataset,
  setActiveTab,
  setLatestChat,
}) => {
  const handlePreview = (datasetId, datasetName) => {
    setPreviewDataset({ id: datasetId, name: datasetName });
  };

  const handleSelectedDataset = (dataset) => {
    setSelectedDataset(dataset);
    setPreviewDataset(null);
    setActiveTab("insights");
    setLatestChat(null);
  };

  return (
    <div className="col-span-12 lg:col-span-3 space-y-4">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-lg shadow-gray-200/40 overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 px-5 py-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2.5">
            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
              <Database className="w-4 h-4" />
            </div>
            Your Datasets
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            {datasets.length} {datasets.length === 1 ? "dataset" : "datasets"}{" "}
            available
          </p>
        </div>

        {/* Datasets list */}
        <div className="p-3 space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar">
          {datasets.map((dataset) => (
            <div
              key={dataset.id}
              onClick={() => handleSelectedDataset(dataset)}
              className={`group relative rounded-xl transition-all duration-300 cursor-pointer ${
                selectedDataset?.id === dataset.id
                  ? "bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-400 shadow-md shadow-blue-200/50"
                  : "bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md hover:shadow-gray-200/50"
              }`}
            >
              {/* Selection indicator */}
              {selectedDataset?.id === dataset.id && (
                <div className="absolute -left-1 top-3 bottom-3 w-1 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-r-full" />
              )}

              <div className="p-3.5">
                {/* Dataset icon and name */}
                <div className="flex items-start gap-3 mb-3">
                  <div
                    className={`p-2 rounded-lg shrink-0 transition-colors ${
                      selectedDataset?.id === dataset.id
                        ? "bg-blue-500 shadow-sm"
                        : "bg-gray-100 group-hover:bg-blue-50"
                    }`}
                  >
                    <FileSpreadsheet
                      className={`w-4 h-4 ${
                        selectedDataset?.id === dataset.id
                          ? "text-white"
                          : "text-gray-600 group-hover:text-blue-600"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-semibold text-sm truncate leading-snug ${
                        selectedDataset?.id === dataset.id
                          ? "text-blue-900"
                          : "text-gray-900"
                      }`}
                    >
                      {dataset.name}
                    </h3>
                    {/* Status badge */}
                    <div className="mt-1.5">
                      <span
                        className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          dataset.status === "ready"
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            : "bg-amber-100 text-amber-700 border border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            dataset.status === "ready"
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                        />
                        {dataset.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div
                    className={`px-2.5 py-2 rounded-lg ${
                      selectedDataset?.id === dataset.id
                        ? "bg-white/60"
                        : "bg-gray-50"
                    }`}
                  >
                    <div className="text-[10px] font-medium text-gray-500 mb-0.5">
                      Rows
                    </div>
                    <div
                      className={`text-sm font-bold ${
                        selectedDataset?.id === dataset.id
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      {dataset.rowCount?.toLocaleString()}
                    </div>
                  </div>
                  <div
                    className={`px-2.5 py-2 rounded-lg ${
                      selectedDataset?.id === dataset.id
                        ? "bg-white/60"
                        : "bg-gray-50"
                    }`}
                  >
                    <div className="text-[10px] font-medium text-gray-500 mb-0.5">
                      Size
                    </div>
                    <div
                      className={`text-sm font-bold ${
                        selectedDataset?.id === dataset.id
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      {formatFileSize(dataset?.fileSize)}
                    </div>
                  </div>
                </div>

                {/* Preview button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreview(dataset.id, dataset.name);
                  }}
                  className={`w-full py-2 px-3 text-xs font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
                    selectedDataset?.id === dataset.id
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow-md"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 group-hover:bg-blue-50 group-hover:text-blue-700"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Preview Data
                </button>
              </div>
            </div>
          ))}

          {/* Empty state */}
          {datasets.length === 0 && (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200 flex items-center justify-center">
                <Upload className="w-8 h-8 text-gray-400" />
              </div>
              <p className="font-medium text-gray-900 mb-1">No datasets yet</p>
              <p className="text-xs text-gray-500">
                Upload your first CSV to get started
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default LeftSideBar;
