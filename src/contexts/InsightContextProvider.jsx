// contexts/InsightsContext.jsx
import { useEffect, useState } from "react";
import { InsightsContext } from "./InsightsContext";

export const InsightsProvider = ({ children }) => {
  const [insights, setInsights] = useState(() => {
    try {
      const saved = localStorage.getItem("insights");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Load from localStorage
  useEffect(() => {
    localStorage.setItem("insights", JSON.stringify(insights));
  }, [insights]);

  // Persist
  useEffect(() => {
    localStorage.setItem("insights", JSON.stringify(insights));
  }, [insights]);

  const addInsight = (result) => {
    setInsights((prev) => [...prev, { ...result, id: Date.now() }]);
  };

  const removeInsight = (id) => {
    setInsights((prev) => prev.filter((i) => i.id !== id));
  };

  const clearInsights = () => setInsights([]);

  return (
    <InsightsContext.Provider
      value={{ insights, addInsight, removeInsight, clearInsights }}
    >
      {children}
    </InsightsContext.Provider>
  );
};
