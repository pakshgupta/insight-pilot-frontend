import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import AuthContext from "./AuthContext";

const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("insightpilot_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [loading, setLoading] = useState(true);
  // const [isAuthenticated, setIsAuthenticated] = useState(false);
  const isAuthenticated = !!user;

  const hasVerified = useRef(false);

  useEffect(() => {
    if (hasVerified.current) return;

    hasVerified.current = true;

    const verifyAuth = async () => {
      try {
        const response = await api.verifyAuth();

        if (response && response.data) {
          setUser(response.data);
        } else {
          // Clear invalid session
          setUser(null);

          localStorage.removeItem("insightpilot_user");
        }
      } catch (error) {
        console.error("Auth verification failed:", error);
        setUser(null);

        localStorage.removeItem("insightpilot_user");
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Listen for logout events (from expired tokens)
  useEffect(() => {
    const handleLogout = () => {
      setUser(null);

      localStorage.removeItem("insightpilot_user");
    };

    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, []);

  // Sync user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem("insightpilot_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("insightpilot_user");
    }
  }, [user]);

  const login = async (email, password) => {
    const response = await api.login(email, password);
    if (response.data) {
      setUser(response.data);
    }
    return response;
  };

  const register = async (username, email, password) => {
    const response = await api.register(username, email, password);
    if (response.data) {
      setUser(response.data);
    }
    return response;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);

      localStorage.removeItem("insightpilot_user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContextProvider;
