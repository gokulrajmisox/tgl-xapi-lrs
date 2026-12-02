"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, FolderGit2, Lock, Sparkles } from "lucide-react";
import type { PublicCourseSummary } from "@/lib/courses/store";

export function CoursesDiscoveryClient({
  courses,
  isAdmin = false,
}: {
  courses: PublicCourseSummary[];
  isAdmin?: boolean;
}) {
  const course = courses[0] ?? null;

  if (!course) {
    return (
      <section className="tgl-glass rounded-3xl p-8 text-center text-xs text-muted-foreground">
        No course configured yet.
      </section>
    );
  }

  const hasAccess = course.enrolled || isAdmin;

  return (
    <div className="space-y-8">
      <section
        aria-label="Flowgrid Creative Web Development Academy"
        className="tgl-glass grid gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.15fr_.85fr]"
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-accent">
              {course.category} · {course.moduleCount} Modules · {course.lessonCount} Lessons ·{" "}
              {course.estimatedHours} Hours
            </span>
            {hasAccess ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={14} aria-hidden="true" />
                {isAdmin && !course.enrolled ? "Admin Access" : `Assigned · ${course.progressPercent}%`}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <Lock size={14} aria-hidden="true" />
                Restricted — Contact Admin
              </span>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              {course.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{course.subtitle}</p>
          </div>

          {course.skills.length > 0 && (
            <div className="tgl-subsurface rounded-2xl p-4 text-xs">
              <p className="font-semibold text-foreground">Core Stack &amp; Capabilities</p>
              <p className="mt-1.5 leading-5 text-accent">{course.skills.join(" · ")}</p>
            </div>
          )}

          <ul className="space-y-2 text-xs leading-5 text-foreground/85">
            {course.outcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-2.5">
                <Sparkles size={13} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="tgl-subsurface flex flex-col justify-between gap-6 rounded-2xl p-6 text-xs">
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
                Access &amp; Final Deliverable
              </p>
              <h3 className="mt-1.5 flex items-center gap-2 text-lg font-semibold text-foreground">
                <FolderGit2 size={16} className="text-accent" aria-hidden="true" />
                {course.projectTitle}
              </h3>
              <p className="mt-1.5 leading-5 text-muted-foreground">
                Lead Instructor: <strong className="text-foreground">{course.mentorName}</strong> ·{" "}
                {course.mentorRole}
              </p>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <p className="font-semibold text-foreground">Completion Requirements</p>
              <ul className="space-y-1.5 text-muted-foreground">
                {course.completionRequirements.map((req) => (
                  <li key={req} className="flex items-start gap-2">
                    <CheckCircle2
                      size={13}
                      className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            {hasAccess ? (
              <Link
                href={`/courses/${course.slug}`}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <BookOpen size={14} aria-hidden="true" />
                Open Course Workspace
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              <div className="space-y-3">
                <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-5 text-amber-800 dark:text-amber-200">
                  Course Access Restricted — Contact your Flowgrid administrator to assign this course to your intern account.
                </p>
                <Link
                  href="/learn"
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground"
                >
                  Return to My Learning
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
