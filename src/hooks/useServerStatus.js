import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getServerState,
  subscribeServerState,
} from "../services/serverStatus";

// Returns { status, isWarming, elapsedSeconds } for the backend wake-up state.
export function useServerStatus() {
  const { status, since } = useSyncExternalStore(
    subscribeServerState,
    getServerState,
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (status !== "warming") return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [status]);

  const isWarming = status === "warming";
  const elapsedSeconds =
    isWarming && since ? Math.max(0, Math.floor((now - since) / 1000)) : 0;

  return { status, isWarming, elapsedSeconds };
}
