import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import { Header } from "@/components/header";
import { SiteFooter } from "@/components/site-footer";
import { CourseWorkspaceClient } from "@/components/course-workspace-client";
import { resolveCurrentActor } from "@/lib/certifications/store";
import { getCourseDetailForActor } from "@/lib/courses/store";
import { buildProgrammeWorkspacePayload } from "@/lib/learning/course-workspace";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getCourseDetailForActor({ slug });
  if (!detail) {
    return { title: "Course Not Found — Flowgrid Learning" };
  }
  return {
    title: `${detail.course.title} — Flowgrid Learning`,
    description: detail.course.subtitle,
  };
}

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ lesson?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const initialLessonId =
    typeof resolvedSearch?.lesson === "string" ? resolvedSearch.lesson.trim() : undefined;

  const actor = await resolveCurrentActor();

  if (!actor.user) {
    redirect(`/auth/login?next=${encodeURIComponent(`/courses/${slug}`)}`);
  }
  if (actor.user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  const payload = await buildProgrammeWorkspacePayload({
    slug,
    user: actor.user,
  });

  if (!payload) {
    notFound();
  }

  // Strict server-side route protection for unassigned interns: do NOT leak syllabus or lessons
  if (payload.detail.locked && actor.user.role !== "admin") {
    return (
      <div className="min-h-screen overflow-x-clip bg-background text-foreground">
        <Header />
        <main className="mx-auto max-w-[820px] px-6 pb-24 pt-36">
          <div className="tgl-glass rounded-3xl p-8 sm:p-10 text-center space-y-4">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300">
              <Lock size={20} aria-hidden="true" />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">
              HTTP 403 · Access Restricted
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
              Course Access Restricted — Contact your Flowgrid administrator
            </h1>
            <p className="mx-auto max-w-lg text-xs leading-6 text-muted-foreground sm:text-sm">
              Your intern account (<strong className="text-foreground">{actor.user.email}</strong>) has not been assigned{" "}
              <strong className="text-foreground">{payload.detail.course.title}</strong> yet. Ask your administrator to enable access in the Intern Manager.
            </p>
            <div className="pt-2">
              <Link
                href="/learn"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-medium text-primary-foreground"
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Return to My Learning
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Header />
      <main>
        <CourseWorkspaceClient
          initialDetail={payload.detail}
          initialLessonId={initialLessonId}
          initialInternshipTrack={payload.internshipTrack}
          initialInternshipApplication={payload.internshipApplication}
          initialProgression={payload.progression}
          initialEnrolledAt={payload.enrolledAt}
          initialCompletedOn={payload.completedOn}
          initialProjectSubmissions={payload.projectSubmissions}
          user={actor.user}
          isSandbox={Boolean(actor.user?.isSandbox)}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
