import { BrowserRouter, Route, Routes } from "react-router";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login ";
import DatasetsContextProvider from "./contexts/DatasetsContextProvider";

const App = () => {
  return (
    <>
      <BrowserRouter>
        <DatasetsContextProvider>
          <Routes>
            <Route path="/*" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </DatasetsContextProvider>
      </BrowserRouter>
    </>
  );
};

export default App;
