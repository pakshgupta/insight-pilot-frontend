import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

export const useInsights = (datasetId) => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadInsights = useCallback(async () => {
    if (!datasetId) {
      console.log("Id is required", datasetId);
      return;
    }
    try {
      setLoading(true);
      const response = await api.getDatasetInsights(datasetId);
      setInsights(response.insights || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [datasetId]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  return { insights, loading, error };
};
