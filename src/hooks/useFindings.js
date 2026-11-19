import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

// Generic "load once per dataset" hook. Results are memoized per dataset for
// the session, since an uploaded dataset never changes.
const sessionCache = new Map();

function useDatasetResource(kind, datasetId, loader) {
  const key = `${kind}:${datasetId}`;
  const [state, setState] = useState(() => ({
    key,
    data: sessionCache.get(key) ?? null,
    error: null,
  }));
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!datasetId) return;
    if (sessionCache.has(key) && nonce === 0) {
      setState({ key, data: sessionCache.get(key), error: null });
      return;
    }
    let cancelled = false;
    setState({ key, data: null, error: null });
    loader(datasetId)
      .then((data) => {
        sessionCache.set(key, data);
        if (!cancelled) setState({ key, data, error: null });
      })
      .catch((err) => !cancelled && setState({ key, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
    // loader is a stable module-level function
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, datasetId, nonce]);

  const fresh = state.key === key;
  const reload = useCallback(() => {
    sessionCache.delete(key);
    setNonce((n) => n + 1);
  }, [key]);

  return {
    data: fresh ? state.data : null,
    error: fresh ? state.error : null,
    loading: !!datasetId && (!fresh || (!state.data && !state.error)),
    reload,
  };
}

export const forgetDataset = (datasetId) => {
  for (const key of sessionCache.keys()) if (key.endsWith(`:${datasetId}`)) sessionCache.delete(key);
};

export const useFindings = (datasetId) =>
  useDatasetResource("findings", datasetId, (id) => api.getDatasetFindings(id));

export const useProfile = (datasetId) =>
  useDatasetResource("profile", datasetId, (id) => api.getDatasetProfile(id));
