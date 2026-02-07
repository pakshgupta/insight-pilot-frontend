import { BrowserRouter, Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard";

import InsightPilotLanding from "./components/InsightPilotLanding";
import Login from "./components/Login ";
import Register from "./components/Register";
import { useAuthContext } from "./contexts/AuthContext";
import AuthContextProvider from "./contexts/AuthContextProvider";
import DatasetsContextProvider from "./contexts/DatasetsContextProvider";

// Wrapper for auth routing
const RootRoute = () => {
  const { user } = useAuthContext();

  // If logged in → Dashboard
  // Else → Landing
  return user ? <Dashboard /> : <InsightPilotLanding />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthContextProvider>
        <DatasetsContextProvider>
          <Routes>
            {/* Login */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Root */}
            <Route path="/*" element={<RootRoute />} />
          </Routes>
        </DatasetsContextProvider>
      </AuthContextProvider>
    </BrowserRouter>
  );
};

export default App;
