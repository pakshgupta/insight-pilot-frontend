import { createContext, useContext } from "react";

export const InsightsContext = createContext();
export const useInsightsContext = () => {
  const context = useContext(InsightsContext);
  if (context == null) {
    throw new Error("useInsights must be used in a InsightsContextProvider");
  }
  return context;
};
