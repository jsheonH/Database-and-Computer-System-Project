import { useState } from "react";
import { Navigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

function SignIn() {
  const { user, loading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle Google sign-in
  const handleGoogleSignIn = async () => {
    setError("");
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log(
        "[SignIn] Google user:",
        result?.user?.email || result?.user?.uid
      );
      // TODO: redirect or refresh auth-aware components after sign-in
    } catch (err) {
      console.error("[SignIn] Google sign-in failed:", err);
      setError(err?.message || "Google sign-in failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect to home if user is already signed in
  if (!loading && user) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-6 pb-16 pt-8 text-slate-900">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-600">
          NYC Airbnb Insights
        </p>
        <h1 className="text-3xl font-bold leading-tight">Sign in</h1>
        <p className="text-slate-600">
          Use your Google account to access this website.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-4">
          {error && (
            <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-[1px] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:translate-y-0"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 488 512"
              className="h-5 w-5"
            >
              <path
                fill="#EA4335"
                d="M488 261.8c0-17.9-1.6-35.1-4.6-51.8H249v98.1h134.7c-5.8 31.3-23.4 57.8-50 75.5v62.7h80.7c47.1-43.4 73.6-107.3 73.6-184.5z"
              />
              <path
                fill="#34A853"
                d="M249 492c67.5 0 124-22.4 165.4-60.7l-80.7-62.7c-22.4 15-51.1 24-84.7 24-65 0-120.1-43.8-139.8-102.9H26.1v64.6C67.5 438.4 152.2 492 249 492z"
              />
              <path
                fill="#4A90E2"
                d="M109.2 289.7c-4.8-15-7.6-30.9-7.6-47.2s2.7-32.2 7.6-47.2V130.7H26.1C9.4 165.3 0 204.4 0 242.5s9.4 77.2 26.1 111.8l83.1-64.6z"
              />
              <path
                fill="#FBBC05"
                d="M249 97.2c36.6 0 69.4 12.6 95.2 37.3l71.4-71.4C373 26.4 316.5 0 249 0 152.2 0 67.5 53.6 26.1 130.7l83.1 64.6C128.9 141 184 97.2 249 97.2z"
              />
            </svg>
            <span>{isLoading ? "Signing in..." : "Continue with Google"}</span>
          </button>

          <p className="text-xs text-slate-500">
            Only google sign-in is supported for secure authentication.
          </p>
        </div>
      </section>
    </div>
  );
}

export default SignIn;
