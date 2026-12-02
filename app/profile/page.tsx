import { redirect } from "next/navigation";
import { RoleShell } from "@/components/role-shell";
import { ProfileClient } from "@/components/profile-client";
import { resolveCurrentActor } from "@/lib/certifications/store";

export const metadata = {
  title: "Profile & Appearance — Flowgrid Learning",
  description:
    "Manage your Flowgrid intern profile name, password security, and Light or Dark workspace theme.",
};

export default async function ProfilePage() {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login?next=/profile");
  }
  if (user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  return (
    <RoleShell
      role={user.role === "admin" ? "admin" : "student"}
      title="Profile & Settings"
      subtitle="Manage your Flowgrid intern profile details, update your password, and choose Light Glassmorphism or Dark Studio polarity."
      primaryAction={{
        label: user.role === "admin" ? "Admin Console" : "My Learning",
        href: user.role === "admin" ? "/admin" : "/learn",
      }}
    >
      <ProfileClient
        uid={user.id}
        initialName={user.name}
        email={user.email}
        role={user.role}
        isSandbox={Boolean(user.isSandbox)}
      />
    </RoleShell>
  );
}
