"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Lock } from "lucide-react";
import {
  completePasswordReset,
  logoutStudent,
  requestPasswordReset,
} from "@/lib/firebase/client";
import { useFirebaseAuth } from "@/components/firebase-provider";
import { sanitizeRedirectPath } from "@/lib/auth/redirects";

type Mode = "login" | "forgot-password" | "reset-password";

export function AuthForm({
  mode,
  initialNeedsAdminSetup = false,
}: {
  mode: Mode;
  initialNeedsAdminSetup?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [oobCode, setOobCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [safeNext, setSafeNext] = useState("/learn");

  // First-run administrator setup state (enabled strictly until primary admin sets initial password)
  const [needsAdminSetup, setNeedsAdminSetup] = useState(initialNeedsAdminSetup);
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupPasswordConfirm, setSetupPasswordConfirm] = useState("");
  const [setupBusy, setSetupBusy] = useState(false);

  const router = useRouter();
  const { user, profile, signedIn, isStaff, loading: authLoading, refreshSession } =
    useFirebaseAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSafeNext(sanitizeRedirectPath(params.get("next"), "/learn"));
    setOobCode(params.get("oobCode"));

    const updatedFlag = params.get("updated");
    if (updatedFlag === "1" && mode === "login") {
      setMessage("Password updated. Sign in with your new credentials.");
    }

    if (mode === "login") {
      void fetch("/api/auth/setup-admin", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { needsAdminSetup?: boolean } | null) => {
          if (data && typeof data.needsAdminSetup === "boolean") {
            setNeedsAdminSetup(data.needsAdminSetup);
          }
        })
        .catch(() => {});
    }
  }, [mode]);

  const activeEmail = user?.email ?? profile?.email ?? "";

  const handleSwitchSignOut = async () => {
    setError("");
    setMessage("");
    setBusy(true);
    try {
      await logoutStudent();
      await refreshSession();
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (mode === "reset-password" && password !== passwordAgain) {
      setError("Those passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
          redirectTo?: string;
          mustChangePassword?: boolean;
          role?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error || "Invalid email or password.");
        }
        await refreshSession();
        const requested = new URLSearchParams(window.location.search).get("next");
        const fallback = payload.redirectTo || (payload.role === "admin" ? "/admin" : "/learn");
        const target = payload.mustChangePassword
          ? "/auth/change-password"
          : sanitizeRedirectPath(requested, fallback);
        router.push(target);
        router.refresh();
      } else if (mode === "forgot-password") {
        await requestPasswordReset(email, `${window.location.origin}/auth/login?updated=1`);
        setMessage(
          "If an authorized Flowgrid account matches that email, a reset notice will be sent. Interns can also request a temporary password from their administrator.",
        );
      } else {
        await completePasswordReset({ oobCode, newPassword: password });
        router.push("/auth/login?updated=1");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleAdminInitialSetup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (setupPassword !== setupPasswordConfirm) {
      setError("Administrator setup passwords do not match.");
      return;
    }
    setSetupBusy(true);
    try {
      const res = await fetch("/api/auth/setup-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          email: setupEmail.trim(),
          password: setupPassword,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Unable to complete administrator setup.");
      }
      await refreshSession();
      router.push(payload.redirectTo || "/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to configure administrator.");
    } finally {
      setSetupBusy(false);
    }
  };

  const title =
    mode === "login"
      ? "Flowgrid Studio Access."
      : mode === "forgot-password"
        ? "Reset your password."
        : "Choose a new password.";
  const description =
    mode === "login"
      ? "Private learning environment exclusively for authorized Flowgrid interns and administrators."
      : mode === "forgot-password"
        ? "Enter your Flowgrid account email or contact your platform administrator for a temporary password reset."
        : "Choose a strong personal password at least 8 characters long.";

  const needsEmail = mode !== "reset-password";
  const needsPassword = mode === "login" || mode === "reset-password";

  return (
    <section className="tgl-glass-strong w-full max-w-[460px] rounded-[28px] p-7 text-foreground sm:p-10">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-full border border-foreground/20 text-[10px] font-semibold tracking-[-0.06em] text-foreground">
            FG
          </span>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
            FLOWGRID LEARNING
          </span>
        </span>
        <Lock size={14} className="text-accent" aria-hidden="true" />
      </div>

      <p className="mt-9 text-[10px] uppercase tracking-[0.22em] text-accent">
        Creative Web Development Academy
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>

      {!authLoading && signedIn && mode === "login" && (
        <div
          role="status"
          className="tgl-subsurface mt-6 rounded-2xl border border-border p-4 text-xs"
        >
          <p className="text-muted-foreground">
            Signed in as{" "}
            <strong className="font-medium text-foreground">{activeEmail}</strong>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              href={isStaff ? "/admin" : safeNext}
              className="inline-flex min-h-9 items-center rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              {isStaff ? "Open Admin Console" : "Open My Learning"}
            </Link>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSwitchSignOut()}
              className="inline-flex min-h-9 items-center rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground hover:border-foreground/30 disabled:opacity-50"
            >
              Sign out &amp; switch account
            </button>
          </div>
        </div>
      )}

      <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
        {needsEmail && (
          <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
            Flowgrid email
            <input
              type="email"
              autoComplete="email"
              placeholder="name@flowgrid.studio"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="h-12 rounded-xl border border-border bg-input px-4 text-sm text-foreground outline-none transition focus:border-accent"
            />
          </label>
        )}
        {needsPassword && (
          <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
            {mode === "reset-password" ? "New password" : "Assigned password"}
            <span className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
                className="h-12 w-full rounded-xl border border-border bg-input px-4 pr-12 text-sm text-foreground outline-none transition focus:border-accent"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>
        )}
        {mode === "reset-password" && (
          <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              value={passwordAgain}
              onChange={(event) => setPasswordAgain(event.target.value)}
              minLength={8}
              required
              className="h-12 rounded-xl border border-border bg-input px-4 text-sm text-foreground outline-none transition focus:border-accent"
            />
          </label>
        )}
        {mode === "login" && (
          <div className="-mt-1 text-right">
            <Link
              href="/auth/forgot-password"
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Need a password reset?
            </Link>
          </div>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-5 text-rose-800 dark:text-rose-200"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            role="status"
            className="rounded-xl border border-accent/25 bg-accent/10 px-3.5 py-2.5 text-xs leading-5 text-foreground"
          >
            {message}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || setupBusy}
          className="mt-2 h-12 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
        >
          {busy
            ? "Verifying credentials…"
            : mode === "login"
              ? "Sign in to Flowgrid"
              : mode === "forgot-password"
                ? "Request password help"
                : "Update password"}
        </button>
      </form>

      {mode === "login" && needsAdminSetup && (
        <div className="mt-6 border-t border-border pt-5">
          <button
            type="button"
            onClick={() => setSetupOpen((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-medium text-accent hover:underline"
          >
            <KeyRound size={14} aria-hidden="true" />
            <span>
              {setupOpen
                ? "Hide First-Run Administrator Setup"
                : "First-Run Administrator Setup"}
            </span>
          </button>

          {setupOpen && (
            <form onSubmit={handleAdminInitialSetup} className="tgl-subsurface mt-4 space-y-3 rounded-2xl p-4">
              <p className="text-[11px] leading-5 text-muted-foreground">
                Configure the initial password for the designated Flowgrid administrator email. This setup locks immediately once claimed.
              </p>
              <label className="flex flex-col gap-1.5 text-xs font-medium">
                Administrator email
                <input
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="admin@flowgrid"
                  className="h-10 rounded-xl border border-border bg-input px-3 text-xs text-foreground outline-none focus:border-accent"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium">
                Initial admin password
                <input
                  type="password"
                  minLength={8}
                  required
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-input px-3 text-xs text-foreground outline-none focus:border-accent"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium">
                Confirm admin password
                <input
                  type="password"
                  minLength={8}
                  required
                  value={setupPasswordConfirm}
                  onChange={(e) => setSetupPasswordConfirm(e.target.value)}
                  className="h-10 rounded-xl border border-border bg-input px-3 text-xs text-foreground outline-none focus:border-accent"
                />
              </label>
              <button
                type="submit"
                disabled={setupBusy}
                className="h-10 w-full rounded-full bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
              >
                {setupBusy ? "Configuring administrator…" : "Initialize Administrator Account"}
              </button>
            </form>
          )}
        </div>
      )}

      {mode !== "login" && (
        <div className="mt-6 text-center text-xs text-muted-foreground">
          <Link href="/auth/login" className="font-medium text-foreground underline underline-offset-4">
            Back to Flowgrid sign in
          </Link>
        </div>
      )}

      <p className="mt-8 border-t border-border pt-5 text-[11px] leading-5 text-muted-foreground">
        Public registration is disabled. Intern credentials and course assignments are provisioned solely by your Flowgrid administrator.
      </p>
    </section>
  );
}
