import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard.jsx";
import InsightPilotLanding from "./components/InsightPilotLanding.jsx";
import Login from "./components/Login .jsx";
import Register from "./components/Register.jsx";
import { useAuthContext } from "./contexts/AuthContext.js";
import AuthContextProvider from "./contexts/AuthContextProvider.jsx";
import DatasetsContextProvider from "./contexts/DatasetsContextProvider.jsx";
import ToastProvider from "./contexts/ToastProvider.jsx";

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthContext();

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Public Route wrapper (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthContext();

  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

// Root route
const RootRoute = () => {
  const { isAuthenticated } = useAuthContext();

  return isAuthenticated ? <Dashboard /> : <InsightPilotLanding />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthContextProvider>
        <ToastProvider>
        <DatasetsContextProvider>
          <Routes>
            {/* Public routes - redirect to dashboard if logged in */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* Protected root - shows dashboard or landing based on auth */}
            <Route path="/*" element={<RootRoute />} />
          </Routes>
        </DatasetsContextProvider>
        </ToastProvider>
      </AuthContextProvider>
    </BrowserRouter>
  );
};

export default App;
