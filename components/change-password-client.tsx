"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useFirebaseAuth } from "@/components/firebase-provider";
import { SignOutButton } from "@/components/sign-out-button";

export function ChangePasswordClient({
  email,
  mustChangePassword,
}: {
  email: string;
  mustChangePassword: boolean;
}) {
  const router = useRouter();
  const { refreshSession } = useFirebaseAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        redirectTo?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Unable to update password.");
      }
      await refreshSession();
      router.replace(payload.redirectTo || "/learn");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password update failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="tgl-glass-strong w-full max-w-[460px] rounded-[28px] p-7 text-foreground sm:p-10">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-full border border-foreground/20 text-[10px] font-semibold tracking-[-0.06em]">
            FG
          </span>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
            FLOWGRID SECURITY
          </span>
        </span>
        <KeyRound size={15} className="text-accent" aria-hidden="true" />
      </div>

      <h1 className="mt-8 text-3xl font-semibold tracking-[-0.05em]">
        {mustChangePassword ? "Set your personal password." : "Update your password."}
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {mustChangePassword
          ? `Signed in as ${email}. Choose a private personal password before entering your Flowgrid Learning workspace.`
          : `Updating credentials for ${email}.`}
      </p>

      <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
          Current temporary password
          <span className="relative">
            <input
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="h-12 w-full rounded-xl border border-border bg-input px-4 pr-12 text-sm text-foreground outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground"
            >
              {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </label>

        <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
          New personal password (min 8 characters)
          <input
            type={showPasswords ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="h-12 rounded-xl border border-border bg-input px-4 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>

        <label className="flex flex-col gap-2 text-xs font-medium text-foreground">
          Confirm new password
          <input
            type={showPasswords ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="h-12 rounded-xl border border-border bg-input px-4 text-sm text-foreground outline-none focus:border-accent"
          />
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-5 text-rose-800 dark:text-rose-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 h-12 rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Saving new password…" : "Save password & continue"}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5 text-xs">
        <SignOutButton />
      </div>
    </section>
  );
}
