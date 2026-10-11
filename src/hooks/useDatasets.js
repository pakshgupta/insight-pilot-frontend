import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

export const useDatasets = () => {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDatasets = useCallback(async () => {
    try {
      const response = await api.getDatasets();
      setDatasets(
        (response.data ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          originalName: item.original_filename,
          datasetType: item.datasetType,
          // The list endpoint doesn't return a status: a stored dataset is ready.
          status: item.status ?? "ready",
          rowCount: item.row_count,
          fileSize: item.file_size_bytes,
          createdAt: item.created_at,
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

  // Resolves once the backend has stored the dataset; insights keep being
  // generated server-side afterwards (the Overview view polls for them).
  const uploadDataset = async (file) => {
    const response = await api.uploadCSV(file);
    await loadDatasets();
    return response;
  };

  return {
    datasets,
    loading,
    error,
    uploadDataset,
    refreshDatasets: loadDatasets,
  };
};
