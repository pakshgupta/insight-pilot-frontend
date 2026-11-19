import { setServerStatus } from "./serverStatus";

const API_BASE_URL = import.meta.env.VITE_API_URL;

// Statuses a sleeping Render instance / its proxy returns while booting.
const COLD_START_STATUSES = new Set([502, 503, 504]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class ServerUnavailableError extends Error {
  constructor() {
    super(
      "The server is taking longer than usual to start. Please try again in a minute.",
    );
    this.name = "ServerUnavailableError";
  }
}

/**
 * fetch that survives a cold-starting backend: network errors, attempt
 * timeouts and 502/503/504 are retried with backoff until `maxWaitMs`.
 * With `signalWarmup`, the UI is told the server is waking up if the
 * first response is slow (>3s) or fails.
 */
async function fetchWithRetry(
  url,
  config = {},
  { maxWaitMs = 90000, attemptTimeoutMs = 25000, signalWarmup = false } = {},
) {
  const start = Date.now();
  let delay = 1500;

  const slowTimer = signalWarmup
    ? setTimeout(() => setServerStatus("warming"), 3000)
    : null;

  try {
    for (;;) {
      const controller = new AbortController();
      const attemptTimer = setTimeout(
        () => controller.abort(),
        attemptTimeoutMs,
      );

      try {
        const response = await fetch(url, {
          ...config,
          signal: controller.signal,
        });
        if (!COLD_START_STATUSES.has(response.status)) {
          setServerStatus("ready");
          return response;
        }
      } catch {
        // Network error or timeout: the instance is most likely still asleep.
      } finally {
        clearTimeout(attemptTimer);
      }

      if (Date.now() - start + delay > maxWaitMs) {
        throw new ServerUnavailableError();
      }
      setServerStatus("warming");
      await sleep(delay);
      delay = Math.min(delay * 1.5, 5000);
    }
  } finally {
    clearTimeout(slowTimer);
  }
}

const readJson = (response) => response.json().catch(() => ({}));

class ApiService {
  constructor() {
    this.isRefreshing = false;
    this.failedQueue = [];
  }

  // Fire-and-forget ping so the backend starts booting before it's needed.
  wakeServer() {
    return fetchWithRetry(
      `${API_BASE_URL}/health`,
      { method: "GET" },
      { maxWaitMs: 120000, signalWarmup: true },
    ).catch(() => {});
  }

  // Keeps the instance (and the session) alive while the dashboard is open.
  async keepAlive() {
    try {
      await fetch(`${API_BASE_URL}/health`);
      await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Keep-alive failed", error);
    }
  }

  processQueue(error, token = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });

    this.failedQueue = [];
  }

  async refreshAccessToken() {
    const response = await fetchWithRetry(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    return await response.json();
  }

  async fetchWithAuth(url, options = {}) {
    // FormData (file uploads) must go out without a Content-Type so the
    // browser sets multipart/form-data with its boundary. Labelling it JSON
    // sends the file into express.json(), which rejects anything over 16kb as
    // "request entity too large".
    const isFormData = options.body instanceof FormData;
    const config = {
      ...options,
      credentials: "include",
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    };

    // Only GETs are safe to retry blindly; POSTs (e.g. AI queries) are not.
    const isGet = (config.method || "GET").toUpperCase() === "GET";
    let response = await (isGet
      ? fetchWithRetry(url, config)
      : fetch(url, config));

    // If we get a 401, try to refresh the token
    if (response.status === 401) {
      if (this.isRefreshing) {
        // Wait for the refresh to complete
        return new Promise((resolve, reject) => {
          this.failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return fetch(url, config);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      this.isRefreshing = true;

      try {
        await this.refreshAccessToken();
        this.processQueue(null);
        this.isRefreshing = false;

        // Retry the original request
        response = await fetch(url, config);
      } catch (refreshError) {
        this.processQueue(refreshError, null);
        this.isRefreshing = false;

        // Only log out when the session is really gone, not when the
        // server is merely unreachable.
        if (!(refreshError instanceof ServerUnavailableError)) {
          window.dispatchEvent(new CustomEvent("auth:logout"));
        }
        throw refreshError;
      }
    }

    return response;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // AUTH ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  // Resolves to { status: "authenticated", data } | { status: "unauthenticated" }
  // | { status: "unreachable" }. Never throws: "unreachable" (server asleep or
  // down) must not be mistaken for "logged out".
  async verifyAuth() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/auth/verify`, {
        method: "GET",
      });

      if (response.ok) {
        const body = await readJson(response);
        return { status: "authenticated", data: body.data };
      }
      if (response.status === 401 || response.status === 403) {
        return { status: "unauthenticated" };
      }
      return { status: "unreachable" };
    } catch (error) {
      if (error instanceof ServerUnavailableError) {
        return { status: "unreachable" };
      }
      // Refresh endpoint rejected us: session is really gone.
      return { status: "unauthenticated" };
    }
  }

  async login(email, password) {
    const response = await fetchWithRetry(
      `${API_BASE_URL}/auth/login`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      },
      { signalWarmup: true },
    );

    if (!response.ok) {
      const error = await readJson(response);
      throw new Error(
        error.message ||
          (response.status === 429
            ? "Too many attempts. Please wait a few minutes and try again."
            : "Login failed"),
      );
    }

    return await response.json();
  }

  async register(username, email, password) {
    const response = await fetchWithRetry(
      `${API_BASE_URL}/auth/register`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      },
      { signalWarmup: true },
    );

    if (!response.ok) {
      const error = await readJson(response);
      throw new Error(error.message || "Registration failed");
    }

    return await response.json();
  }

  async logout() {
    const response = await this.fetchWithAuth(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }

    return await response.json();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // DATASET ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  async uploadCSV(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await this.fetchWithAuth(`${API_BASE_URL}/files/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Upload failed");
    }

    return await response.json();
  }

  async getDatasets() {
    const response = await this.fetchWithAuth(`${API_BASE_URL}/files/`);

    if (!response.ok) {
      throw new Error("Failed to fetch datasets");
    }

    return await response.json();
  }

  async getDatasetPreview(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}/preview`,
    );

    if (!response.ok) {
      throw new Error("Failed to load preview");
    }

    const body = await response.json();
    return body.data;
  }

  // Throws with the server's message so the UI can show something useful.
  async getJson(path, fallback) {
    const response = await this.fetchWithAuth(`${API_BASE_URL}${path}`);
    const body = await readJson(response);
    if (!response.ok) throw new Error(body.message || body.error || fallback);
    return body.data;
  }

  getDatasetInsights(datasetId) {
    return this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}/insights`,
    ).then(async (response) => {
      if (!response.ok) throw new Error("Failed to fetch insights");
      return response.json();
    });
  }

  // { findings: [...], context: { metric, granularity, period, ... } }
  getDatasetFindings(datasetId) {
    return this.getJson(`/files/datasets/${datasetId}/findings`, "Couldn't load findings");
  }

  // { rowCount, duplicates, health, columns: [...] }
  getDatasetProfile(datasetId) {
    return this.getJson(`/files/datasets/${datasetId}/profile`, "Couldn't load the profile");
  }

  // { columns, rows, total, page, pageSize }
  getDatasetRows(datasetId, { page = 1, pageSize = 50, sort, dir, q } = {}) {
    const params = new URLSearchParams({ page, pageSize });
    if (sort) params.set("sort", sort);
    if (dir) params.set("dir", dir);
    if (q) params.set("q", q);
    return this.getJson(`/files/datasets/${datasetId}/rows?${params}`, "Couldn't load rows");
  }

  async downloadDataset(datasetId, filename = "dataset.csv") {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}/export`,
      { headers: { "Content-Type": "text/csv" } },
    );
    if (!response.ok) throw new Error("Export failed");
    const url = URL.createObjectURL(await response.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async renameDataset(datasetId, name) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}`,
      { method: "PATCH", body: JSON.stringify({ name }) },
    );
    const body = await readJson(response);
    if (!response.ok) throw new Error(body.message || "Rename failed");
    return body.data;
  }

  async deleteDataset(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}`,
      { method: "DELETE" },
    );
    const body = await readJson(response);
    if (!response.ok) throw new Error(body.message || "Failed to delete dataset");
    return body.data;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // QUERY ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  async askQuery(datasetId, query) {
    const response = await this.fetchWithAuth(`${API_BASE_URL}/queries/ask`, {
      method: "POST",
      body: JSON.stringify({
        datasetId,
        query,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Query failed");
    }

    return await response.json();
  }

  async getQuerySuggestions(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/queries/suggestions/${datasetId}`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch suggestions");
    }

    return await response.json();
  }

  async getQueryHistory(datasetId, limit = 20) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/queries/history/${datasetId}?limit=${limit}`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch query history");
    }

    return await response.json();
  }

  async rerunQuery(queryId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/queries/rerun/${queryId}`,
      {
        method: "POST",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to rerun query");
    }

    return await response.json();
  }

  async submitFeedback(queryId, rating, feedback) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/queries/feedback/${queryId}`,
      {
        method: "POST",
        body: JSON.stringify({ rating, feedback }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to submit feedback");
    }

    return await response.json();
  }
}

export default new ApiService();
