import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../contexts/AuthContext";
import { useServerStatus } from "../hooks/useServerStatus";
import ServerWakeBanner from "./ServerWakeBanner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDemoMode, setIsDemoMode] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuthContext();
  const { isWarming } = useServerStatus();

  // Pre-fill demo credentials
  const DEMO_EMAIL = "insightpilottest@gmail.com";
  const DEMO_PASSWORD = "insight_pilot@123";

  // Auto-fill demo credentials on mount
  useEffect(() => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setIsDemoMode(true);
  }, []);

  // login() waits out a cold start (retrying) instead of failing fast.
  const handleDemoLogin = async () => {
    setError("");
    setLoading(true);

    try {
      await login(email, password, { isDemo: true });
      navigate("/");
    } catch (err) {
      setError(err.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegularLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password, { isDemo: false });
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    if (isDemoMode) {
      setEmail("");
      setPassword("");
      setIsDemoMode(false);
    } else {
      setEmail(DEMO_EMAIL);
      setPassword(DEMO_PASSWORD);
      setIsDemoMode(true);
    }
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-black">
      <div className="w-full max-w-sm">
        <ServerWakeBanner />

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              🔍 <strong>Demo Mode</strong> - Try Insight Pilot with pre-loaded
              data
            </p>
            {/* <p className="text-xs text-blue-600 mt-1">
              3 free AI queries • 5 sample resumes included
            </p> */}
          </div>
        )}

        <form
          onSubmit={isDemoMode ? (e) => e.preventDefault() : handleRegularLogin}
          className="border border-gray-200 p-6"
        >
          <h1 className="text-lg font-medium mb-6">
            {isDemoMode ? "Demo Login" : "Login"}
          </h1>

          <div className="mb-4">
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isDemoMode}
              className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black disabled:bg-gray-50 disabled:text-gray-600"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isDemoMode}
              className="w-full border border-gray-300 px-3 py-2 text-sm outline-none focus:border-black disabled:bg-gray-50 disabled:text-gray-600"
            />
          </div>

          {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

          {isDemoMode ? (
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full bg-black text-white py-2 text-sm hover:bg-gray-800 transition disabled:opacity-50 mb-3"
            >
              {loading
                ? isWarming
                  ? "Waiting for server…"
                  : "Loading Demo..."
                : "Continue as Demo User"}
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="w-full border border-black py-2 text-sm hover:bg-black hover:text-white transition disabled:opacity-50 mb-3"
            >
              {loading
                ? isWarming
                  ? "Waiting for server…"
                  : "Signing in..."
                : "Sign in"}
            </button>
          )}

          {/* Toggle Button */}
          <button
            type="button"
            onClick={toggleMode}
            className="w-full text-sm text-gray-600 hover:text-black transition"
          >
            {isDemoMode
              ? "Have an account? Sign in instead"
              : "Try demo instead"}
          </button>

          {!isDemoMode && (
            <p className="text-xs text-gray-500 mt-4 text-center">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="text-black hover:underline"
              >
                Sign up
              </button>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
