import { useEffect, useState } from "react";
import api from "../services/api.js";

const POLL_MS = 4000;
const MAX_POLLS = 20; // ~80s: insight generation runs async after upload

// Loads auto-insights for a dataset. Right after an upload they may not exist
// yet, so an empty result is polled for a while before giving up.
export const useInsights = (datasetId) => {
  const [state, setState] = useState({
    datasetId: null,
    insights: [],
    error: null,
    polls: 0,
  });

  useEffect(() => {
    if (!datasetId) return;
    let cancelled = false;
    let timer;

    const load = async (polls) => {
      try {
        const response = await api.getDatasetInsights(datasetId);
        if (cancelled) return;
        const insights = response.insights || [];
        setState({ datasetId, insights, error: null, polls });
        if (insights.length === 0 && polls < MAX_POLLS) {
          timer = setTimeout(() => load(polls + 1), POLL_MS);
        }
      } catch (err) {
        if (cancelled) return;
        setState({ datasetId, insights: [], error: err.message, polls });
      }
    };

    load(0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [datasetId]);

  const fresh = state.datasetId === datasetId;
  const insights = fresh ? state.insights : [];
  const error = fresh ? state.error : null;
  const loading = !!datasetId && (!fresh || (!error && insights.length === 0 && state.polls < MAX_POLLS));

  return { insights, loading, error };
};
