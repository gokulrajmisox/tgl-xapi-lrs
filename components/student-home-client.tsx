"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  FolderGit2,
  GitBranch,
  Layers3,
  Lock,
  Network,
  PlayCircle,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { CourseDetailResponse, PublicCourseSummary } from "@/lib/courses/store";
import {
  formatProjectStatusLabel,
  type MentorMessageRecord,
  type ProjectSubmissionRecord,
} from "@/lib/learning-workspace-types";
import { computeUnifiedProgrammeProgression } from "@/lib/learning/progression";
import type { LearningUniverseSnapshot } from "@/lib/learning/skills-universe";
import { AnimatedLearningMetrics } from "@/components/learning-visualizations/AnimatedLearningMetrics";
import { LearningRoadmapView } from "@/components/learning-visualizations/LearningRoadmapView";
import { LearningUniverseGraph } from "@/components/learning-visualizations/LearningUniverseGraph";
import { MySkillsShowcase } from "@/components/learning-visualizations/MySkillsShowcase";
import { AchievementsPanel } from "@/components/learning-visualizations/AchievementsPanel";
import Magnet from "@/components/react-bits/Magnet";

type MyLearningTab = "continue" | "roadmap" | "skills" | "universe" | "achievements";

const VALID_TABS: MyLearningTab[] = [
  "continue",
  "roadmap",
  "skills",
  "universe",
  "achievements",
];

export function StudentHomeClient({
  learnerName,
  isAdmin = false,
  initialTab,
  learningUniverse,
  courses,
  courseDetails = [],
  submissions,
  messages,
}: {
  learnerName: string;
  isAdmin?: boolean;
  initialTab?: string;
  learningUniverse: LearningUniverseSnapshot;
  courses: PublicCourseSummary[];
  courseDetails?: CourseDetailResponse[];
  submissions: ProjectSubmissionRecord[];
  messages: MentorMessageRecord[];
}) {
  const [activeTab, setActiveTab] = useState<MyLearningTab>(() => {
    if (initialTab && VALID_TABS.includes(initialTab as MyLearningTab)) {
      return initialTab as MyLearningTab;
    }
    return "continue";
  });
  const [selectedSkillId, setSelectedSkillId] = useState<string>(
    () =>
      learningUniverse.nodes.find((n) => n.status === "acquired")?.id ??
      learningUniverse.nodes.find((n) => n.status === "in_progress")?.id ??
      learningUniverse.nodes[0]?.id ??
      "",
  );

  const primaryCourse = courses[0] ?? null;
  const hasAccess = Boolean(primaryCourse?.enrolled || isAdmin);
  const primaryDetail = useMemo(
    () =>
      primaryCourse
        ? courseDetails.find((d) => !d.locked && d.course.id === primaryCourse.id) ?? null
        : null,
    [courseDetails, primaryCourse],
  );

  const primarySubmission = useMemo(
    () =>
      primaryCourse
        ? submissions.find((s) => s.projectSlug === primaryCourse.projectSlug) ?? submissions[0] ?? null
        : submissions[0] ?? null,
    [primaryCourse, submissions],
  );

  const progression = useMemo(() => {
    if (!primaryCourse) return null;
    return computeUnifiedProgrammeProgression({
      enrolled: hasAccess,
      completedLessonCount: primaryCourse.completedLessonCount,
      totalLessonCount: primaryCourse.lessonCount,
      quizPassed: primaryCourse.quizPassed,
      projectStatus: primarySubmission?.status ?? "not_started",
      hasInternshipTrack: false,
      totalInternshipTasks: 0,
      approvedInternshipTasksCount: 0,
      internshipFinalApproved: false,
    });
  }, [primaryCourse, hasAccess, primarySubmission]);

  const moduleStats = useMemo(() => {
    if (!primaryDetail || primaryDetail.locked) {
      return {
        completedModulesCount: 0,
        totalModulesCount: primaryCourse?.moduleCount ?? 8,
        currentModuleTitle: primaryCourse ? "Module 1: The New Era of Web Design" : "Creative Web Development",
        recentLessons: [] as Array<{
          id: string;
          title: string;
          moduleTitle: string;
          durationLabel: string;
          completed: boolean;
          href: string;
        }>,
      };
    }

    let completedModulesCount = 0;
    let firstIncompleteModuleTitle: string | null = null;
    const lessonLookup = new Map<
      string,
      { id: string; title: string; moduleTitle: string; durationLabel: string; completed: boolean }
    >();

    for (const mod of primaryDetail.modules) {
      const modDone =
        mod.lessons.length > 0 &&
        mod.lessons.every((l) => primaryDetail.lessonProgress[l.id]?.status === "completed");
      if (modDone) {
        completedModulesCount += 1;
      } else if (!firstIncompleteModuleTitle) {
        firstIncompleteModuleTitle = mod.title;
      }

      for (const les of mod.lessons) {
        lessonLookup.set(les.id, {
          id: les.id,
          title: les.title,
          moduleTitle: mod.title,
          durationLabel: les.durationLabel,
          completed: primaryDetail.lessonProgress[les.id]?.status === "completed",
        });
      }
    }

    const recentVisits = primaryDetail.course.recentLessonVisits ?? [];
    const recentLessons = recentVisits
      .map((visit) => lessonLookup.get(visit.lessonId))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .slice(0, 4)
      .map((item) => ({
        ...item,
        href: `/courses/${primaryDetail.course.slug}?lesson=${encodeURIComponent(item.id)}`,
      }));

    if (recentLessons.length === 0) {
      const firstMod = primaryDetail.modules[0];
      if (firstMod) {
        for (const les of firstMod.lessons.slice(0, 3)) {
          const entry = lessonLookup.get(les.id);
          if (entry) {
            recentLessons.push({
              ...entry,
              href: `/courses/${primaryDetail.course.slug}?lesson=${encodeURIComponent(les.id)}`,
            });
          }
        }
      }
    }

    return {
      completedModulesCount,
      totalModulesCount: primaryDetail.modules.length,
      currentModuleTitle:
        firstIncompleteModuleTitle ??
        primaryDetail.modules[primaryDetail.modules.length - 1]?.title ??
        "All Modules Complete",
      recentLessons,
    };
  }, [primaryDetail, primaryCourse]);

  const realNotifications = useMemo(() => {
    const notes: Array<{ id: string; label: string; detail: string; timestamp: string }> = [];

    for (const sub of submissions) {
      if (sub.mentorFeedback && sub.reviewedAt) {
        notes.push({
          id: `sub-${sub.id}`,
          label: `Project Review · ${sub.customProjectTitle || sub.projectTitle}`,
          detail: `${formatProjectStatusLabel(sub.status)}: ${sub.mentorFeedback}`,
          timestamp: sub.reviewedAt,
        });
      }
    }

    for (const msg of messages.filter((m) => m.authorRole === "mentor")) {
      notes.push({
        id: `msg-${msg.id}`,
        label: `${msg.authorName} · ${msg.topic}`,
        detail: msg.body,
        timestamp: msg.createdAt,
      });
    }

    return notes
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }, [submissions, messages]);

  const inspectSkillInUniverse = (skillId?: string) => {
    if (skillId) {
      setSelectedSkillId(skillId);
    }
    setActiveTab("universe");
  };

  return (
    <div className="space-y-6">
      {/* Unified Flowgrid Dashboard Switcher */}
      <nav aria-label="My Learning views" className="tgl-glass rounded-2xl p-2">
        <div
          role="tablist"
          aria-label="Intern workspace sections"
          className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap"
        >
          {(
            [
              { id: "continue", label: "Continue Learning", icon: Compass },
              { id: "roadmap", label: "Learning Roadmap", icon: GitBranch },
              { id: "skills", label: "My Skills", icon: Layers3 },
              { id: "universe", label: "Learning Universe", icon: Network },
              { id: "achievements", label: "Achievements", icon: Trophy },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground"
                }`}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Animated Real Learning Metrics Strip */}
      <AnimatedLearningMetrics metrics={learningUniverse.metrics} />

      {activeTab === "roadmap" && (
        <LearningRoadmapView
          roadmaps={learningUniverse.roadmaps}
          onInspectSkill={(id) => inspectSkillInUniverse(id)}
        />
      )}

      {activeTab === "skills" && (
        <MySkillsShowcase
          categories={learningUniverse.categories}
          nodes={learningUniverse.nodes}
          selectedNodeId={selectedSkillId}
          onSelectNodeId={setSelectedSkillId}
          onOpenConstellation={(id) => inspectSkillInUniverse(id)}
        />
      )}

      {activeTab === "universe" && (
        <LearningUniverseGraph
          nodes={learningUniverse.nodes}
          edges={learningUniverse.edges}
          selectedNodeId={selectedSkillId}
          onSelectNodeId={setSelectedSkillId}
        />
      )}

      {activeTab === "achievements" && (
        <AchievementsPanel
          achievements={learningUniverse.achievements}
          metrics={learningUniverse.metrics}
          submissions={submissions}
        />
      )}

      {activeTab === "continue" && (
        <div className="space-y-8">
          {/* Assigned Course Card OR Restricted Notice */}
          {!hasAccess || !primaryCourse ? (
            <section
              aria-labelledby="no-course-assigned"
              className="tgl-glass rounded-3xl p-7 sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
                    <Lock size={13} aria-hidden="true" />
                    Access Restricted
                  </p>
                  <h2
                    id="no-course-assigned"
                    className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl"
                  >
                    No Course Assigned Yet — Contact your Flowgrid administrator
                  </h2>
                  <p className="max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
                    Welcome, {learnerName}. Your intern account is active, and your administrator can assign{" "}
                    <strong className="text-foreground">Creative Web Development: From AI to Immersive Experiences</strong>{" "}
                    from the Flowgrid Admin Console.
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-medium text-foreground hover:border-foreground/30"
                >
                  Check Course Access
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : (
            <>
              {/* Hero Continue Learning Card */}
              <section
                aria-labelledby="my-learning-next"
                className="tgl-glass flex flex-col justify-between gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-7"
              >
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
                    <Sparkles size={13} aria-hidden="true" />
                    Assigned Flowgrid Track · {moduleStats.currentModuleTitle}
                  </p>
                  <h2
                    id="my-learning-next"
                    className="text-xl font-semibold tracking-[-0.03em] text-foreground sm:text-2xl"
                  >
                    {primaryCourse.title}
                  </h2>
                  <p className="max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
                    {progression
                      ? `${progression.completedStepsCount}/${progression.totalStepsCount} roadmap stages done — ${progression.nextRequirement}`
                      : primaryCourse.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("universe")}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-5 py-3 text-xs font-medium text-foreground transition-colors hover:border-foreground/30"
                  >
                    <Network size={14} className="text-accent" aria-hidden="true" />
                    Skill Constellation
                  </button>
                  <Magnet padding={60} magnetStrength={2.8} maxOffset={7}>
                    <Link
                      href={`/courses/${primaryCourse.slug}`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-xs font-medium text-accent-foreground shadow-sm transition-opacity hover:opacity-90"
                    >
                      <PlayCircle size={15} aria-hidden="true" />
                      Continue Learning
                    </Link>
                  </Magnet>
                </div>
              </section>

              {/* Single Assigned Course Summary + Final Project Card */}
              <section
                aria-labelledby="assigned-course-summary"
                className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]"
              >
                <article className="tgl-glass flex flex-col justify-between gap-5 rounded-3xl p-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-accent">
                        {primaryCourse.category} · {primaryCourse.estimatedHours}h Academy
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={12} aria-hidden="true" />
                        {moduleStats.completedModulesCount}/{moduleStats.totalModulesCount} modules complete
                      </span>
                    </div>

                    <div>
                      <h3
                        id="assigned-course-summary"
                        className="text-lg font-semibold tracking-[-0.03em] text-foreground"
                      >
                        {primaryCourse.title}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {primaryCourse.subtitle}
                      </p>
                    </div>

                    <div className="tgl-subsurface rounded-2xl p-4 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-foreground">
                          Course Progress ({primaryCourse.completedLessonCount}/
                          {primaryCourse.lessonCount} lessons)
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-accent">
                          {primaryCourse.progressPercent}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/10">
                        <div
                          className="h-full rounded-full bg-accent transition-all"
                          style={{ width: `${primaryCourse.progressPercent}%` }}
                        />
                      </div>
                      <p className="mt-2.5 text-[11px] leading-4 text-muted-foreground">
                        Current focus:{" "}
                        <span className="font-medium text-foreground">
                          {moduleStats.currentModuleTitle}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="tgl-subsurface rounded-xl px-3 py-2">
                        <span className="text-muted-foreground">Modules</span>
                        <p className="mt-0.5 font-mono font-medium tabular-nums text-foreground">
                          {moduleStats.completedModulesCount}/{moduleStats.totalModulesCount}
                        </p>
                      </div>
                      <div className="tgl-subsurface rounded-xl px-3 py-2">
                        <span className="text-muted-foreground">Exercises</span>
                        <p className="mt-0.5 font-mono font-medium tabular-nums text-foreground">
                          {primaryCourse.completedExerciseCount}/{primaryCourse.totalExerciseCount}
                        </p>
                      </div>
                      <div className="tgl-subsurface rounded-xl px-3 py-2">
                        <span className="text-muted-foreground">Final Project</span>
                        <p className="mt-0.5 truncate font-medium text-foreground">
                          {formatProjectStatusLabel(primarySubmission?.status ?? "not_started")}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="text-[11px] text-muted-foreground">
                      Mentor: {primaryCourse.mentorName}
                    </span>
                    <Link
                      href={`/courses/${primaryCourse.slug}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      Open Course Workspace
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </article>

                {/* Final Project Status Card */}
                <article className="tgl-glass flex flex-col justify-between gap-4 rounded-3xl p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-accent">
                        <FolderGit2 size={13} aria-hidden="true" />
                        Final Project Milestone
                      </span>
                      <span
                        className={`font-semibold ${
                          primarySubmission?.status === "approved"
                            ? "text-emerald-700 dark:text-emerald-300"
                            : primarySubmission?.status === "revision_required"
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-foreground"
                        }`}
                      >
                        {formatProjectStatusLabel(primarySubmission?.status ?? "not_started")}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground">
                      {primarySubmission?.customProjectTitle || primaryCourse.projectTitle}
                    </h3>
                    <p className="text-xs leading-5 text-muted-foreground">
                      Build, animate, and deploy an award-worthy interactive website combining AI workflows, React/Motion/GSAP, and WebGL/3D scenes.
                    </p>

                    {primarySubmission?.mentorFeedback && (
                      <div className="rounded-xl border border-border bg-card p-3 text-xs">
                        <p className="font-semibold text-foreground">
                          Admin Feedback ({primarySubmission.mentorName})
                        </p>
                        <p className="mt-1 leading-5 text-muted-foreground">
                          {primarySubmission.mentorFeedback}
                        </p>
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/courses/${primaryCourse.slug}#roadmap-step-project_submitted`}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30"
                  >
                    {primarySubmission?.status === "approved"
                      ? "Inspect Approved Capstone"
                      : "Manage Final Project"}
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </article>
              </section>

              {/* Bottom Row: Recently Accessed Lessons + Mentor Notifications */}
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="tgl-glass rounded-3xl p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                      <Clock size={16} className="text-accent" aria-hidden="true" />
                      <span>Recently Accessed Lessons</span>
                    </h2>
                    <Link
                      href={`/courses/${primaryCourse.slug}`}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      View all {primaryCourse.lessonCount} lessons
                    </Link>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    {moduleStats.recentLessons.map((les) => (
                      <Link
                        key={les.id}
                        href={les.href}
                        className="tgl-subsurface flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-colors hover:border-foreground/25"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {les.completed ? (
                            <CheckCircle2
                              size={14}
                              className="shrink-0 text-emerald-600 dark:text-emerald-300"
                              aria-hidden="true"
                            />
                          ) : (
                            <BookOpen
                              size={14}
                              className="shrink-0 text-accent"
                              aria-hidden="true"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">{les.title}</p>
                            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                              {les.moduleTitle} · {les.durationLabel}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-accent">
                          Open →
                        </span>
                      </Link>
                    ))}
                    {moduleStats.recentLessons.length === 0 && (
                      <p className="text-muted-foreground">
                        Open your course workspace to start Module 1 and track recently visited lessons here.
                      </p>
                    )}
                  </div>
                </section>

                <section className="tgl-glass rounded-3xl p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                      <Bell size={15} className="text-accent" aria-hidden="true" />
                      <span>Project Review &amp; Mentor Updates ({realNotifications.length})</span>
                    </h2>
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs">
                    {realNotifications.map((item) => (
                      <div key={item.id} className="tgl-subsurface rounded-2xl p-3.5">
                        <p className="font-semibold text-foreground">{item.label}</p>
                        <p className="mt-1 leading-5 text-muted-foreground">{item.detail}</p>
                      </div>
                    ))}
                    {realNotifications.length === 0 && (
                      <p className="text-muted-foreground">
                        Updates appear here whenever your Flowgrid administrator reviews your Final Project or posts module notes.
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
