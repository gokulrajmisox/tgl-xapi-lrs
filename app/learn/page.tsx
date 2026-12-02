import { redirect } from "next/navigation";
import { RoleShell } from "@/components/role-shell";
import { StudentHomeClient } from "@/components/student-home-client";
import { getLearnerSnapshotAsync } from "@/lib/learning-workspace-store";
import {
  getCourseDetailForActor,
  listCoursesCatalog,
  type CourseDetailResponse,
} from "@/lib/courses/store";
import { resolveCurrentActor } from "@/lib/certifications/store";
import { buildLearningUniverseSnapshot } from "@/lib/learning/skills-universe";

export const metadata = {
  title: "My Learning — Flowgrid Learning",
  description:
    "Flowgrid intern learning dashboard with Creative Web Development modules, interactive Skill Constellation, visual roadmap, and final project review.",
};

export default async function StudentHomePage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login?next=/learn");
  }
  if (user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  const resolvedSearch = searchParams ? await searchParams : undefined;
  const initialTab =
    typeof resolvedSearch?.tab === "string" ? resolvedSearch.tab.trim() : undefined;

  const actorId = user.id;
  const learnerName = user.name?.trim() || "Intern";

  const [workspace, courses] = await Promise.all([
    getLearnerSnapshotAsync(actorId),
    listCoursesCatalog(actorId),
  ]);

  const rawDetails = await Promise.all(
    courses.map((c) =>
      getCourseDetailForActor({
        slug: c.slug,
        userId: actorId,
        bypassLockForAdmin: user.role === "admin",
      }),
    ),
  );
  const courseDetails = rawDetails.filter(
    (d): d is CourseDetailResponse => Boolean(d),
  );

  const learningUniverse = buildLearningUniverseSnapshot({
    courseDetails,
    submissions: workspace.submissions,
    internships: [],
    applications: [],
  });

  const primaryCourse = courses[0] ?? null;

  return (
    <RoleShell
      role="student"
      title={`My Learning · ${learnerName}`}
      subtitle="Creative Web Development Academy — interactive Skill Constellation, guided 8-module roadmap, practical exercises, and capstone project review."
      primaryAction={
        primaryCourse?.enrolled || user.role === "admin"
          ? {
              label: "Continue Learning",
              href: `/courses/${primaryCourse?.slug ?? "creative-web-development"}`,
            }
          : {
              label: "View Academy",
              href: "/courses",
            }
      }
    >
      <StudentHomeClient
        learnerName={learnerName}
        isAdmin={user.role === "admin"}
        initialTab={initialTab}
        learningUniverse={learningUniverse}
        courses={courses}
        courseDetails={courseDetails}
        submissions={workspace.submissions}
        messages={workspace.messages}
      />
    </RoleShell>
  );
}
