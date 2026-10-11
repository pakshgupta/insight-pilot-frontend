import { useCallback, useState } from "react";

const MAX_PINS = 24;
const keyFor = (datasetId) => `insightpilot_pins_${datasetId}`;

const read = (datasetId) => {
  try {
    const raw = localStorage.getItem(keyFor(datasetId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const write = (datasetId, pins) => {
  try {
    localStorage.setItem(keyFor(datasetId), JSON.stringify(pins));
  } catch {
    // Storage full or blocked: pins just won't persist across reloads.
  }
};

// Per-dataset "Board" of saved answers, persisted in localStorage.
export function usePinned(datasetId) {
  const [store, setStore] = useState({ datasetId, pins: read(datasetId) });

  // Re-read when the active dataset changes (derived state, no effect needed).
  let current = store;
  if (store.datasetId !== datasetId) {
    current = { datasetId, pins: datasetId ? read(datasetId) : [] };
    setStore(current);
  }
  const pins = current.pins;

  const commit = useCallback(
    (updater) => {
      setStore((prev) => {
        const next = updater(prev.pins).slice(0, MAX_PINS);
        if (datasetId) write(datasetId, next);
        return { datasetId, pins: next };
      });
    },
    [datasetId],
  );

  const pin = useCallback(
    (entry) =>
      commit((prev) => [
        { ...entry, id: entry.id ?? crypto.randomUUID(), pinnedAt: Date.now() },
        ...prev.filter((p) => p.query !== entry.query),
      ]),
    [commit],
  );

  const unpin = useCallback(
    (query) => commit((prev) => prev.filter((p) => p.query !== query)),
    [commit],
  );

  const clear = useCallback(() => commit(() => []), [commit]);
  const isPinned = useCallback(
    (query) => pins.some((p) => p.query === query),
    [pins],
  );

  return { pins, pin, unpin, clear, isPinned };
}
