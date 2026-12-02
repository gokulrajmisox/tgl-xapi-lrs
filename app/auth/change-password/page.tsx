import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ChangePasswordClient } from "@/components/change-password-client";
import { resolveCurrentActor } from "@/lib/certifications/store";

export const metadata: Metadata = {
  title: "Change Password — Flowgrid Learning",
  description: "Update your assigned Flowgrid Learning password.",
};

export default async function ChangePasswordPage() {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-20 text-foreground">
      <ChangePasswordClient
        email={user.email}
        mustChangePassword={Boolean(user.mustChangePassword)}
      />
    </main>
  );
}
