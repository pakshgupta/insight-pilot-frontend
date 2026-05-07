const API_BASE_URL = import.meta.env.VITE_API_URL;

class ApiService {
  constructor() {
    this.isRefreshing = false;
    this.failedQueue = [];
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
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    return await response.json();
  }

  async fetchWithAuth(url, options = {}) {
    const config = {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };

    let response = await fetch(url, config);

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

        // Redirect to login
        window.dispatchEvent(new CustomEvent("auth:logout"));
        throw refreshError;
      }
    }

    return response;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // AUTH ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  async verifyAuth() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/auth/verify`, {
        method: "GET",
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error("Auth verification failed:", error);
      return null;
    }
  }

  async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Login failed");
    }

    return await response.json();
  }

  async register(username, email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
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
      headers: {}, // Let browser set Content-Type for FormData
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

  async getDatasetMetadata(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/datasets/${datasetId}/metadata`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch metadata");
    }

    return await response.json();
  }

  async getDatasetInsights(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/files/datasets/${datasetId}/insights`,
    );

    if (!response.ok) {
      throw new Error("Failed to fetch insights");
    }

    return await response.json();
  }

  async deleteDataset(datasetId) {
    const response = await this.fetchWithAuth(
      `${API_BASE_URL}/datasets/${datasetId}`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete dataset");
    }

    return await response.json();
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
