"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Lock,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { AchievementMilestone, LearningUniverseMetrics } from "@/lib/learning/skills-universe";
import {
  formatProjectStatusLabel,
  type ProjectSubmissionRecord,
} from "@/lib/learning-workspace-types";

export function AchievementsPanel({
  achievements,
  metrics,
  submissions,
}: {
  achievements: AchievementMilestone[];
  metrics: LearningUniverseMetrics;
  submissions: ProjectSubmissionRecord[];
}) {
  const approvedProjects = submissions.filter((s) => s.status === "approved");
  const activeProjects = submissions.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Milestone Badges Grid */}
      <section className="tgl-glass rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-[-0.03em] text-foreground">
              <Trophy size={18} className="text-accent" aria-hidden="true" />
              Verified Learning Milestones
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Unlocked automatically from completed modules, interactive exercises, quizzes, and approved capstone projects.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold tabular-nums text-accent">
            {achievements.filter((a) => a.earned).length}/{achievements.length} unlocked
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => (
            <article
              key={ach.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 text-xs ${
                ach.earned
                  ? "border-emerald-500/40 bg-emerald-500/[0.07]"
                  : "tgl-subsurface opacity-85"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="uppercase tracking-[0.12em] text-muted-foreground">
                    {ach.category}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      ach.earned
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-muted-foreground"
                    }`}
                  >
                    {ach.earned ? (
                      <>
                        <CheckCircle2 size={12} aria-hidden="true" /> Earned
                      </>
                    ) : (
                      <>
                        <Lock size={11} aria-hidden="true" /> Locked
                      </>
                    )}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{ach.title}</h3>
                <p className="leading-5 text-muted-foreground">{ach.detail}</p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-[11px]">
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {ach.metricLabel}
                </span>
                {ach.href && (
                  <Link
                    href={ach.href}
                    className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                  >
                    Open <ArrowRight size={11} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Final Project Showcase & Review History */}
      <section className="tgl-glass rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <FolderGit2 size={16} className="text-accent" aria-hidden="true" />
            Final Interactive Website Showcase ({approvedProjects.length} approved)
          </h3>
          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-muted-foreground">
            <Sparkles size={12} className="text-accent" aria-hidden="true" />
            {metrics.learningHoursCompleted}h verified study
          </span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 text-xs">
          {activeProjects.map((sub) => (
            <div key={sub.id} className="tgl-subsurface rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-foreground">
                  {sub.customProjectTitle || sub.projectTitle}
                </p>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    sub.status === "approved"
                      ? "text-emerald-700 dark:text-emerald-300"
                      : sub.status === "revision_required"
                        ? "text-amber-700 dark:text-amber-300"
                        : "text-accent"
                  }`}
                >
                  {sub.status === "approved" && <CheckCircle2 size={12} aria-hidden="true" />}
                  {formatProjectStatusLabel(sub.status)}
                </span>
              </div>
              {sub.technologiesUsed && sub.technologiesUsed.length > 0 && (
                <p className="text-[11px] font-medium text-accent">
                  {sub.technologiesUsed.join(" · ")}
                </p>
              )}
              <div className="flex flex-wrap gap-3 text-[11px]">
                {sub.deploymentUrl && (
                  <a
                    href={sub.deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    Live Website <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
                {(sub.githubUrl || sub.artifactUrl) && (
                  <a
                    href={sub.githubUrl || sub.artifactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                  >
                    GitHub Repository <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
              </div>
              {sub.mentorFeedback && (
                <p className="rounded-lg border border-border bg-card p-2.5 text-[11px] text-muted-foreground">
                  Reviewer ({sub.mentorName}): {sub.mentorFeedback}
                </p>
              )}
            </div>
          ))}
          {activeProjects.length === 0 && (
            <p className="text-muted-foreground">
              Complete your 8 learning modules and submit your flagship interactive website inside the course workspace for admin review.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
