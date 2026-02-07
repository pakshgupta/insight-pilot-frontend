const API_BASE_URL = import.meta.env.VITE_API_URL;

class ApiService {
  constructor() {
    this.token = localStorage.getItem("authToken");
  }

  setAuthToken(token) {
    this.token = token;
    localStorage.setItem("authToken", token);
  }

  getHeaders() {
    const headers = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // DATASET ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  async uploadCSV(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/files/upload`,
      {
        method: "POST",
        credentials: "include", // 👈 send cookies

        // headers: {
        //   Authorization: `Bearer ${this.token}`,
        // },
        body: formData,
      },
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Upload failed");
    }

    return await response.json();
  }

  async getDatasets() {
    // const response = await fetch(`${API_BASE_URL}/datasets`, {
    //   headers: this.getHeaders(),
    // });
    const response = await fetch(`${import.meta.env.VITE_API_URL}/files/`, {
      credentials: "include", // 👈 send cookies
    });

    if (!response.ok) {
      throw new Error("Failed to fetch datasets");
    }

    return await response.json();
  }

  async getDatasetMetadata(datasetId) {
    const response = await fetch(
      `${API_BASE_URL}/datasets/${datasetId}/metadata`,
      {
        headers: this.getHeaders(),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch metadata");
    }

    return await response.json();
  }

  async getDatasetInsights(datasetId) {
    const response = await fetch(
      // `${API_BASE_URL}/datasets/${datasetId}/insights`,
      `${import.meta.env.VITE_API_URL}/files/datasets/${datasetId}/insights`,
      {
        credentials: "include", // 👈 send cookies
      },
      // {
      //   headers: this.getHeaders(),
      // },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch insights");
    }

    return await response.json();
  }

  async deleteDataset(datasetId) {
    const response = await fetch(`${API_BASE_URL}/datasets/${datasetId}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error("Failed to delete dataset");
    }

    return await response.json();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // QUERY ENDPOINTS
  // ─────────────────────────────────────────────────────────────────────────

  async askQuery(datasetId, query) {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/queries/ask`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({
          datasetId,
          query,
        }),
        credentials: "include",
      },
    );
    console.log("Response from askQuery:", response);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Query failed");
    }

    return await response.json();
  }

  async getQuerySuggestions(datasetId) {
    const response = await fetch(
      `${API_BASE_URL}/queries/suggestions/${datasetId}`,
      {
        headers: this.getHeaders(),
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch suggestions");
    }

    return await response.json();
  }

  async getQueryHistory(datasetId, limit = 20) {
    const response = await fetch(
      `${API_BASE_URL}/queries/history/${datasetId}?limit=${limit}`,
      {
        headers: this.getHeaders(),
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch query history");
    }

    return await response.json();
  }

  async rerunQuery(queryId) {
    const response = await fetch(`${API_BASE_URL}/queries/rerun/${queryId}`, {
      method: "POST",
      headers: this.getHeaders(),
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Failed to rerun query");
    }

    return await response.json();
  }

  async submitFeedback(queryId, rating, feedback) {
    const response = await fetch(
      `${API_BASE_URL}/queries/feedback/${queryId}`,
      {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify({ rating, feedback }),
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to submit feedback");
    }

    return await response.json();
  }
}

export default new ApiService();
