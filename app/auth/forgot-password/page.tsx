import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Password Recovery — Flowgrid Learning",
  description:
    "Request password recovery assistance for your authorized Flowgrid Learning account.",
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-20 text-foreground">
      <AuthForm mode="forgot-password" />
    </main>
  );
}
