import { useState } from "react";
import DatasetsContext from "./DatasetsContext";

const DatasetsContextProvider = ({ children }) => {
  const [csvData, setCsvData] = useState([]);
  return (
    <DatasetsContext.Provider value={{ csvData, setCsvData }}>
      {children}
    </DatasetsContext.Provider>
  );
};
export default DatasetsContextProvider;
