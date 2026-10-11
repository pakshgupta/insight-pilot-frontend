// Tiny external store tracking whether the (free-tier, sleeping) backend is awake.
// status: "unknown" | "warming" | "ready"
let state = { status: "unknown", since: null };
const listeners = new Set();

export const getServerState = () => state;

export const setServerStatus = (status) => {
  if (state.status === status) return;
  state = {
    status,
    since: status === "warming" ? Date.now() : null,
  };
  listeners.forEach((listener) => listener());
};

export const subscribeServerState = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
