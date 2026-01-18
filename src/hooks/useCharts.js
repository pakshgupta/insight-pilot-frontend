import { useCallback, useEffect, useState } from "react";
import api from "../services/api.js";

export const useChat = (datasetId) => {
  const [chatHistory, setChatHistory] = useState([]);
  const [isQuerying, setIsQuerying] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Load chat history
  useEffect(() => {
    if (!datasetId) return;

    const loadHistory = async () => {
      try {
        const response = await api.getQueryHistory(datasetId);

        // Convert query history to chat format
        const formattedHistory = response.history.map((h) => ({
          id: h.id,
          query: h.natural_language_query,
          response: {
            sql: h.generated_sql,
            chartType: h.chart_type,
            executionTime: h.execution_time_ms,
            // Note: You'll need to store actual results in query_history table
          },
          timestamp: h.created_at,
        }));

        setChatHistory(formattedHistory);
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };

    loadHistory();
  }, [datasetId]);

  // Load suggestions
  useEffect(() => {
    if (!datasetId) return;

    const loadSuggestions = async () => {
      try {
        const response = await api.getQuerySuggestions(datasetId);
        setSuggestions(response.suggestions || []);
      } catch (err) {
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

        const newChatItem = {
          id: Date.now().toString(),
          query,
          response: {
            success: response.success,
            sql: response.sql,
            data: response.data,
            chartType: response.chart?.type,
            chartConfig: response.chart?.config,
            summary: response.summary,
            executionTime: response.executionTime,
            rowCount: response.rowCount,
          },
          timestamp: new Date().toISOString(),
        };

        setChatHistory((prev) => [...prev, newChatItem]);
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
    suggestions,
    askQuery,
    clearHistory,
  };
};
