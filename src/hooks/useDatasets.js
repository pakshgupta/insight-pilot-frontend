import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

export const useDatasets = () => {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // const { setCsvData } = useDatasetsContext();
  const loadDatasets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.getDatasets();
      console.log("thsis is respnse", response.data);
      // setDatasets(response.data || []);
      setDatasets(
        response.data.map((item) => ({
          id: item.id,
          name: item.name,
          // datasetId: item.datasetId,
          datasetType: item.datasetType,
          status: item.status,
          rowCount: item.row_count,
          fileSize: item.file_size_bytes,
          // columnCount: item.tableSchema.columnCount,
        })),
      );

      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDatasets();
  }, [loadDatasets]);

  const uploadDataset = async (file) => {
    try {
      const response = await api.uploadCSV(file);

      // Add the new dataset to the list with 'processing' status
      const newDataset = {
        id: response.datasetId,
        name: response.metadata.name,
        status: "processing",
        ...response.metadata,
      };

      setDatasets((prev) => [...prev, newDataset]);

      // Poll for completion
      const pollInterval = setInterval(async () => {
        try {
          const updatedDatasets = await api.getDatasets();
          const dataset = updatedDatasets.datasets.find(
            (d) => d.id === response.datasetId,
          );

          if (dataset && dataset.status === "ready") {
            clearInterval(pollInterval);
            setDatasets(updatedDatasets.datasets);
          }
        } catch (error) {
          console.log(error);
          clearInterval(pollInterval);
        }
      }, 2000);

      return response;
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const deleteDataset = async (datasetId) => {
    try {
      await api.deleteDataset(datasetId);
      setDatasets((prev) => prev.filter((d) => d.id !== datasetId));
    } catch (err) {
      throw new Error(err.message);
    }
  };

  return {
    datasets,
    loading,
    error,
    uploadDataset,
    deleteDataset,
    refreshDatasets: loadDatasets,
  };
};
