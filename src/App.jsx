import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard.jsx";
import InsightPilotLanding from "./components/InsightPilotLanding.jsx";
import Login from "./components/Login .jsx";
import Register from "./components/Register.jsx";
import { useAuthContext } from "./contexts/AuthContext.js";
import AuthContextProvider from "./contexts/AuthContextProvider.jsx";
import DatasetsContextProvider from "./contexts/DatasetsContextProvider.jsx";

// Loading component
const LoadingScreen = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      fontSize: "1.5rem",
    }}
  >
    Loading...
  </div>
);

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuthContext();

  if (loading) {
    return <LoadingScreen />;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Public Route wrapper (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuthContext();

  if (loading) {
    return <LoadingScreen />;
  }

  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

// Root route
const RootRoute = () => {
  const { isAuthenticated, loading } = useAuthContext();

  if (loading) {
    return <LoadingScreen />;
  }

  return isAuthenticated ? <Dashboard /> : <InsightPilotLanding />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthContextProvider>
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
      </AuthContextProvider>
    </BrowserRouter>
  );
};

export default App;
