import Link from "next/link";
import { redirect } from "next/navigation";
import { RoleShell } from "@/components/role-shell";
import { AdminOperationsClient } from "@/components/admin-operations-client";
import { isPrivilegedStaffEmail } from "@/lib/auth/access";
import {
  listAdminDirectoryUsers,
  resolveCurrentActor,
} from "@/lib/certifications/store";
import { listCoursesCatalog } from "@/lib/courses/store";
import { getMentorConsoleDataAsync } from "@/lib/learning-workspace-store";

export const metadata = {
  title: "Admin Console — Flowgrid Learning",
  description:
    "Flowgrid Learning administration console for managing intern accounts, course assignments, Final Project reviews, and the Creative Web Development curriculum.",
};

export type AdminSection = "overview" | "interns" | "reviews" | "curriculum";

function normalizeSection(raw?: string): AdminSection {
  if (raw === "interns") return "interns";
  if (raw === "reviews" || raw === "projects") return "reviews";
  if (raw === "curriculum" || raw === "courses") return "curriculum";
  return "overview";
}

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login?next=/admin");
  }
  if (user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  if (user.role !== "admin" || !isPrivilegedStaffEmail(user.email)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
        <section className="tgl-glass max-w-lg rounded-2xl p-8">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Flowgrid Learning / Admin
          </p>
          <h1 className="mt-4 text-3xl font-medium tracking-[-0.05em]">
            Administrator access required.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Your account does not hold the server-verified administrator role required to manage Flowgrid interns or review projects.
          </p>
          <Link
            href="/learn"
            className="mt-6 inline-flex text-xs text-[var(--accent)] underline underline-offset-4"
          >
            Return to My Learning
          </Link>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const initialSection = normalizeSection(params.section);
  const [initialCourses, mentorData, directoryUsers] = await Promise.all([
    listCoursesCatalog(user.id, true),
    getMentorConsoleDataAsync(),
    listAdminDirectoryUsers(),
  ]);

  return (
    <RoleShell
      role="admin"
      title="Flowgrid Admin Console"
      subtitle="Manage authorized intern access, review Final Project live sites, and curate Creative Web Development modules"
      primaryAction={{
        label: "Open Course Workspace",
        href: "/courses/creative-web-development",
      }}
    >
      <AdminOperationsClient
        key={initialSection}
        adminName={user.name || "Gokul Raj"}
        initialSection={initialSection}
        initialCourses={initialCourses}
        initialCohorts={mentorData.cohorts}
        initialSubmissions={mentorData.submissions}
        initialUsers={directoryUsers}
      />
    </RoleShell>
  );
}
