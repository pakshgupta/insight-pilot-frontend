import { createContext, useContext } from "react";

const DatasetsContext = createContext();
export default DatasetsContext;

export const useDatasetsContext = () => {
  const context = useContext(DatasetsContext);
  if (context == null) {
    throw new Error("useDatasetsContext must be used in a DatasetsProvider");
  }
  return context;
};
