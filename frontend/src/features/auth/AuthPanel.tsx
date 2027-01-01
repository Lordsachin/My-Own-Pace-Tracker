import { useState } from "react";
import type { FormEvent } from "react";
import { loginAccount, logoutAccount, registerAccount } from "./api";
import type { AuthUser } from "./types";

interface AuthPanelProps {
  user: AuthUser | null;
  loading: boolean;
  onAuthChange: (user: AuthUser | null) => void;
  onStartTyping?: () => void;
}

type AuthMode = "login" | "register";

export function AuthPanel({
  user,
  loading,
  onAuthChange,
  onStartTyping,
}: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const nextUser =
        mode === "register"
          ? await registerAccount(email, password)
          : await loginAccount(email, password);
      setPassword("");
      onAuthChange(nextUser);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setError(null);
    setSubmitting(true);

    try {
      await logoutAccount();
      onAuthChange(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to sign out.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8">
        <p className="text-sm text-muted">Checking your session…</p>
      </section>
    );
  }

  if (user) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">
            Signed in
          </p>
          <p className="mt-1 text-sm font-medium text-text">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={submitting}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {submitting ? "Signing out…" : "Sign out"}
        </button>

        {error && (
          <p className="w-full text-xs text-accent" role="alert">
            {error}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="border-t border-border pt-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif text-3xl font-normal text-text">
          {mode === "login" ? "Sign in" : "Create account"}
        </h2>

        <div className="flex border border-border p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`px-3 py-1 font-medium transition-colors ${
              mode === "login"
                ? "bg-accent text-bg"
                : "text-muted hover:text-text"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`px-3 py-1 font-medium transition-colors ${
              mode === "register"
                ? "bg-accent text-bg"
                : "text-muted hover:text-text"
            }`}
          >
            Register
          </button>
        </div>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium text-muted"
          >
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              onStartTyping?.();
              setEmail(e.target.value);
            }}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-medium text-muted"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            value={password}
            onChange={(e) => {
              onStartTyping?.();
              setPassword(e.target.value);
            }}
            placeholder={
              mode === "register" ? "At least 8 characters" : "Your password"
            }
            className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>

        {error && (
          <p className="text-xs text-accent" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          {submitting
            ? mode === "register"
              ? "Creating account…"
              : "Signing in…"
            : mode === "register"
              ? "Create account"
              : "Sign in"}
        </button>
      </form>
    </section>
  );
}
