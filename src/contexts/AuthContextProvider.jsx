import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import AuthContext from "./AuthContext";

const AuthContextProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("insightpilot_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const isAuthenticated = !!user;

  const hasVerified = useRef(false);

  useEffect(() => {
    if (hasVerified.current) return;

    hasVerified.current = true;

    // Start waking the (sleeping) backend immediately, whatever the page.
    api.wakeServer();

    // Optimistic: a cached user is shown right away and verified in the
    // background, so a cold server never blocks the UI.
    if (!localStorage.getItem("insightpilot_user")) return;

    const verifyAuth = async () => {
      const result = await api.verifyAuth();

      if (result.status === "authenticated" && result.data) {
        setUser((prev) => ({ ...prev, ...result.data }));
      } else if (result.status === "unauthenticated") {
        setUser(null);
      }
      // "unreachable": keep the cached session; requests will retry later.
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

  const login = async (email, password, { isDemo = false } = {}) => {
    const response = await api.login(email, password);
    if (response.data) {
      setUser({ ...response.data, isDemo });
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
