import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { needsAdminInitialSetup } from "@/lib/auth/intern-store";

export const metadata: Metadata = {
  title: "Sign In — Flowgrid Learning",
  description:
    "Sign in to Flowgrid Learning with your assigned Flowgrid intern or administrator credentials.",
};

export default function LoginPage() {
  const needsAdminSetup = needsAdminInitialSetup();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-20 text-foreground">
      <AuthForm mode="login" initialNeedsAdminSetup={needsAdminSetup} />
    </main>
  );
}
