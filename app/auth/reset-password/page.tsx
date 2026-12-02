import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Reset Password — Flowgrid Learning",
  description:
    "Choose a new personal password for your authorized Flowgrid Learning account.",
};

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-20 text-foreground">
      <AuthForm mode="reset-password" />
    </main>
  );
}
