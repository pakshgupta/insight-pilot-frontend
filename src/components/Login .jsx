import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../contexts/AuthContext";
import { useServerStatus } from "../hooks/useServerStatus";
import AuthLayout from "./auth/AuthLayout";
import Field from "./auth/Field";
import ServerWakeBanner from "./ServerWakeBanner";

const DEMO_EMAIL = "insightpilottest@gmail.com";
const DEMO_PASSWORD = "insight_pilot@123";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(null); // "demo" | "login" | null
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuthContext();
  const { isWarming } = useServerStatus();

  // login() waits out a cold start (retrying) instead of failing fast.
  const submit = async (kind, creds, isDemo) => {
    setError("");
    setLoading(kind);
    try {
      await login(creds.email, creds.password, { isDemo });
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(null);
    }
  };

  const busyLabel = isWarming ? "Waiting for server…" : null;

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={
        <>
          New to InsightPilot?{" "}
          <button
            onClick={() => navigate("/register")}
            className="font-medium text-brand-700 hover:underline"
          >
            Create an account
          </button>
        </>
      }
    >
      <ServerWakeBanner />

      <button
        type="button"
        onClick={() => submit("demo", { email: DEMO_EMAIL, password: DEMO_PASSWORD }, true)}
        disabled={!!loading}
        className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-600 px-4 py-3 text-sm font-medium text-white shadow-raised transition hover:bg-brand-700 disabled:opacity-70"
      >
        {loading === "demo" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {loading === "demo" ? (busyLabel ?? "Opening demo…") : "Try the demo — no signup"}
      </button>
      <p className="mt-2 text-center text-xs text-ink-3">
        Explore with pre-loaded data in a limited demo workspace.
      </p>

      <div className="my-6 flex items-center gap-4 text-xs text-ink-3">
        <span className="h-px flex-1 bg-line" /> or sign in with email
        <span className="h-px flex-1 bg-line" />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit("login", { email, password }, false);
        }}
        className="space-y-4"
      >
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={!!loading}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={!!loading}
        />

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!!loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white disabled:opacity-60"
        >
          {loading === "login" && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading === "login" ? (busyLabel ?? "Signing in…") : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
