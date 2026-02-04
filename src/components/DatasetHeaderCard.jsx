const DatasetHeaderCard = ({ selectedDataset }) => {
  return (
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
                <span className="font-medium">Primary Metric:</span>{" "}
                {selectedDataset.primaryMetric}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatasetHeaderCard;
