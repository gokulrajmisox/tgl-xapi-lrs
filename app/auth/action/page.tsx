import type { Metadata } from "next";
import { AuthActionClient } from "@/components/auth-action-client";

export const metadata: Metadata = {
  title: "Account Action — Flowgrid Learning",
  description:
    "Complete an authorized Flowgrid Learning password reset action.",
};

export default function AuthActionPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-20 text-foreground">
      <AuthActionClient />
    </main>
  );
}
