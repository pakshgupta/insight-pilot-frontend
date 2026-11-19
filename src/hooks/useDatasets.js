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
          datasetType: item.dataset_type,
          status: item.status ?? "ready",
          columnCount: item.column_count,
          lastQueriedAt: item.last_queried_at,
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

  const renameDataset = async (id, name) => {
    await api.renameDataset(id, name);
    setDatasets((prev) => prev.map((d) => (d.id === id ? { ...d, name } : d)));
  };

  const deleteDataset = async (id) => {
    await api.deleteDataset(id);
    setDatasets((prev) => prev.filter((d) => d.id !== id));
  };

  return {
    datasets,
    renameDataset,
    deleteDataset,
    loading,
    error,
    uploadDataset,
    refreshDatasets: loadDatasets,
  };
};
