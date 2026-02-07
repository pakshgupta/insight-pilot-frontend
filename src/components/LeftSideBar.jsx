import { Database, Upload } from "lucide-react";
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
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Database className="w-5 h-5 text-blue-600" />
          Datasets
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
              </div>{" "}
              <div className="text-xs text-gray-500 mt-1">
                {formatFileSize(dataset?.fileSize)}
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
  );
};

export default LeftSideBar;
