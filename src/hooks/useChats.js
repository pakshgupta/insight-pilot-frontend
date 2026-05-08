import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

export const useChat = (datasetId) => {
  const [chatHistory, setChatHistory] = useState([]);
  const [isQuerying, setIsQuerying] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const normalizeQuery = (query) => {
    return query
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, "")
      .replace(/\s+/g, " ")
      .replace(/\b(show|me|please|can|you|give|find|display)\b/g, "")
      .replace(/\bwhat is\b/g, "")
      .replace(/\baverage\b/g, "avg")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Load chat history
  useEffect(() => {
    if (!datasetId) return;

    const loadHistory = async () => {
      try {
        setLoadingHistory(true);
        const response = await api.getQueryHistory(datasetId);

        // Convert query history to chat format
        const formattedHistory = response.history.map((h) => ({
          id: h.id,
          query: h.natural_language_query,
          response: {
            sql: h.generated_sql,
            chartType: h.chart_type,
            executionTime: h.execution_time_ms,
            rowCount: h.rows_returned,
            success: h.execution_status,
            data: h.result_data,
            summary: h.summary,
          },
          timestamp: h.created_at,
        }));

        setChatHistory(formattedHistory);
        setLoadingHistory(false);
      } catch (err) {
        setLoadingHistory(false);
        console.error("Failed to load chat history:", err);
      }
    };

    loadHistory();
  }, [datasetId]);

  // // Load suggestions
  useEffect(() => {
    if (!datasetId) return;

    const loadSuggestions = async () => {
      try {
        setLoadingSuggestions(true);
        const response = await api.getQuerySuggestions(datasetId);
        setSuggestions(response.suggestions || []);
        setLoadingSuggestions(false);
      } catch (err) {
        setLoadingSuggestions(false);
        console.error("Failed to load suggestions:", err);
      }
    };

    loadSuggestions();
  }, [datasetId]);

  const askQuery = useCallback(
    async (query) => {
      if (!query.trim() || !datasetId) return;

      setIsQuerying(true);
      try {
        const response = await api.askQuery(datasetId, query);
        const xAxis = response.data?.map((item) => item[0]) || [];
        const newChatItem = {
          id: Date.now().toString(),
          query,
          response: {
            query: query,
            success: response.success,
            sql: response.sql,
            data: response.data,
            xAxis: xAxis,
            chartType: response.chart?.type,
            chartConfig: response.chart?.config.series,
            summary: response.summary,
            executionTime: response.executionTime,
            rowCount: response.rowCount,
            cached: response.cached,
          },
          timestamp: new Date().toISOString(),
        };

        setChatHistory((prev) => {
          const normalizedNew = normalizeQuery(query);

          // Remove existing duplicate
          const filtered = prev.filter(
            (item) => normalizeQuery(item.query) !== normalizedNew,
          );

          return [newChatItem, ...filtered];
        });

        return response;
      } catch (err) {
        // Add error to chat
        const errorItem = {
          id: Date.now().toString(),
          query,
          response: {
            success: false,
            error: err.message,
          },
          timestamp: new Date().toISOString(),
        };

        setChatHistory((prev) => [...prev, errorItem]);
        throw err;
      } finally {
        setIsQuerying(false);
      }
    },
    [datasetId],
  );

  const clearHistory = () => {
    setChatHistory([]);
  };

  return {
    chatHistory,
    isQuerying,
    askQuery,
    clearHistory,
    suggestions,
    loadingHistory,
    loadingSuggestions,
  };
};
