"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";
import type { CourseDetailResponse } from "@/lib/courses/store";
import type {
  InternshipApplicationRecord,
  InternshipRecord,
} from "@/lib/certifications/store";
import type {
  ProjectSubmissionRecord,
  SupportingFileMeta,
} from "@/lib/learning-workspace-types";
import {
  computeUnifiedProgrammeProgression,
  type ProgressionStepKey,
  type UnifiedProgrammeProgression,
} from "@/lib/learning/progression";
import { LearningWorkspaceHeader } from "@/components/workspace/LearningWorkspaceHeader";
import { LearningRoadmap } from "@/components/workspace/LearningRoadmap";
import { WorkspaceProgressSidebar } from "@/components/workspace/WorkspaceProgressSidebar";
import { syncProjectSubmissionToFirestore } from "@/lib/firebase/firestore-sync";

type WorkspaceActor = {
  id: string;
  name: string;
  email: string;
  role: string;
  isSandbox?: boolean;
} | null;

const ALL_STEP_KEYS: ProgressionStepKey[] = [
  "enrolled",
  "learning_modules",
  "modules_completed",
  "project_unlocked",
  "project_submitted",
  "project_approved",
  "program_completed",
];

function buildDefaultExpanded(
  progression: UnifiedProgrammeProgression | null,
): Record<ProgressionStepKey, boolean> {
  const map = Object.fromEntries(ALL_STEP_KEYS.map((k) => [k, false])) as Record<
    ProgressionStepKey,
    boolean
  >;
  if (!progression) return map;
  map[progression.currentStep.key] = true;
  if (
    progression.currentStep.key === "project_unlocked" ||
    progression.currentStep.key === "project_approved"
  ) {
    map.project_submitted = true;
  }
  return map;
}

export function CourseWorkspaceClient({
  initialDetail,
  initialLessonId,
  initialInternshipTrack = null,
  initialInternshipApplication = null,
  initialProgression = null,
  initialEnrolledAt = null,
  initialCompletedOn = null,
  initialProjectSubmissions = [],
  user,
}: {
  initialDetail: CourseDetailResponse;
  initialLessonId?: string;
  initialInternshipTrack?: InternshipRecord | null;
  initialInternshipApplication?: InternshipApplicationRecord | null;
  initialProgression?: UnifiedProgrammeProgression | null;
  initialEnrolledAt?: string | null;
  initialCompletedOn?: string | null;
  initialProjectSubmissions?: ProjectSubmissionRecord[];
  user: WorkspaceActor;
  isSandbox?: boolean;
}) {
  const router = useRouter();
  const [detail, setDetail] = useState<CourseDetailResponse>(initialDetail);
  const [internshipTrack, setInternshipTrack] = useState<InternshipRecord | null>(
    initialInternshipTrack,
  );
  const [internshipApplication, setInternshipApplication] =
    useState<InternshipApplicationRecord | null>(initialInternshipApplication);
  const [enrolledAt, setEnrolledAt] = useState<string | null>(initialEnrolledAt);
  const [completedOn, setCompletedOn] = useState<string | null>(initialCompletedOn);

  const [expandedSteps, setExpandedSteps] = useState<Record<ProgressionStepKey, boolean>>(
    () => {
      const base = buildDefaultExpanded(initialProgression);
      if (initialLessonId && !initialDetail.locked) {
        const hasRequested = initialDetail.modules.some((m) =>
          m.lessons.some((l) => l.id === initialLessonId),
        );
        if (hasRequested) {
          base.learning_modules = true;
        }
      }
      return base;
    },
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    if (!initialDetail.locked && initialDetail.modules[0]?.lessons[0]) {
      const allLessonIds = new Set(
        initialDetail.modules.flatMap((m) => m.lessons.map((l) => l.id)),
      );
      if (initialLessonId && allLessonIds.has(initialLessonId)) {
        return initialLessonId;
      }
      if (
        initialDetail.lastVisitedLessonId &&
        allLessonIds.has(initialDetail.lastVisitedLessonId)
      ) {
        return initialDetail.lastVisitedLessonId;
      }
      for (const mod of initialDetail.modules) {
        for (const les of mod.lessons) {
          if (initialDetail.lessonProgress[les.id]?.status !== "completed") {
            return les.id;
          }
        }
      }
      return initialDetail.modules[0].lessons[0].id;
    }
    return "";
  });
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);
  const [busyExerciseLessonId, setBusyExerciseLessonId] = useState<string | null>(null);
  const [busyKnowledgeLessonId, setBusyKnowledgeLessonId] = useState<string | null>(null);
  const [busyLessonQuizId, setBusyLessonQuizId] = useState<string | null>(null);
  const [busyModuleQuizId, setBusyModuleQuizId] = useState<string | null>(null);
  const [moduleQuizExplanations, setModuleQuizExplanations] = useState<
    Record<string, Record<string, string>>
  >({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Assignments & Quiz state
  const [assignmentTexts, setAssignmentTexts] = useState<Record<string, string>>({});
  const [assignmentUrls, setAssignmentUrls] = useState<Record<string, string>>({});
  const [busyAssignmentId, setBusyAssignmentId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => {
    if (!initialDetail.locked && initialDetail.quizAttempt) {
      return initialDetail.quizAttempt.answers;
    }
    return {};
  });
  const [quizExplanations, setQuizExplanations] = useState<Record<string, string>>(() => {
    if (!initialDetail.locked && initialDetail.quizAttempt) {
      const map: Record<string, string> = {};
      for (const q of initialDetail.quiz.questions) {
        if (q.explanation) map[q.id] = q.explanation;
      }
      return map;
    }
    return {};
  });
  const [busyQuiz, setBusyQuiz] = useState(false);

  // Final Capstone Website Project state
  const [submissions, setSubmissions] = useState<ProjectSubmissionRecord[]>(
    initialProjectSubmissions,
  );
  const latestRevision =
    initialProjectSubmissions[0]?.status === "revision_required"
      ? initialProjectSubmissions[0]
      : null;

  const [customProjectTitle, setCustomProjectTitle] = useState(
    () => latestRevision?.customProjectTitle ?? "",
  );
  const [githubUrl, setGithubUrl] = useState(
    () => latestRevision?.githubUrl || latestRevision?.artifactUrl || "",
  );
  const [deploymentUrl, setDeploymentUrl] = useState(
    () => latestRevision?.deploymentUrl ?? "",
  );
  const [presentationVideoUrl, setPresentationVideoUrl] = useState(
    () => latestRevision?.presentationVideoUrl ?? "",
  );
  const [technologiesInput, setTechnologiesInput] = useState(
    () => latestRevision?.technologiesUsed?.join(", ") ?? "React, Three.js, GSAP, Framer Motion, Tailwind CSS",
  );
  const [supportingEvidence, setSupportingEvidence] = useState(
    () => latestRevision?.supportingEvidence ?? "",
  );
  const [supportingFiles, setSupportingFiles] = useState<SupportingFileMeta[]>([]);
  const [summary, setSummary] = useState(
    () => latestRevision?.summary ?? "",
  );
  const [reflection, setReflection] = useState("");
  const [submittingProject, setSubmittingProject] = useState(false);

  const refreshDetail = useCallback(async () => {
    const res = await fetch(`/api/courses/${detail.course.slug}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const fresh = (await res.json()) as CourseDetailResponse & {
      internshipTrack?: InternshipRecord | null;
      internshipApplication?: InternshipApplicationRecord | null;
      progression?: UnifiedProgrammeProgression | null;
      enrolledAt?: string | null;
      completedOn?: string | null;
      projectSubmissions?: ProjectSubmissionRecord[];
    };
    setDetail(fresh);
    if ("internshipTrack" in fresh) {
      setInternshipTrack(fresh.internshipTrack ?? null);
    }
    if ("internshipApplication" in fresh) {
      setInternshipApplication(fresh.internshipApplication ?? null);
    }
    if ("enrolledAt" in fresh) setEnrolledAt(fresh.enrolledAt ?? null);
    if ("completedOn" in fresh) setCompletedOn(fresh.completedOn ?? null);
    if ("projectSubmissions" in fresh && fresh.projectSubmissions) {
      setSubmissions(fresh.projectSubmissions);
    }
    if (!fresh.locked) {
      const validIds = new Set(fresh.modules.flatMap((m) => m.lessons.map((l) => l.id)));
      const firstId = fresh.modules[0]?.lessons[0]?.id ?? "";
      setActiveLessonId((prev) => {
        if (prev && validIds.has(prev)) return prev;
        if (fresh.lastVisitedLessonId && validIds.has(fresh.lastVisitedLessonId)) {
          return fresh.lastVisitedLessonId;
        }
        return firstId;
      });
      if (fresh.quizAttempt) {
        setQuizAnswers(fresh.quizAttempt.answers);
      }
      if (fresh.progression) {
        setExpandedSteps((prev) => ({
          ...prev,
          [fresh.progression!.currentStep.key]: true,
        }));
      }
    }
    router.refresh();
  }, [detail.course.slug, router]);

  useEffect(() => {
    if (detail.locked || initialProjectSubmissions.length > 0) return;
    const projectSlug = detail.project.slug;
    fetch("/api/workspace/learner", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.workspace?.submissions) {
          const allSubs = data.workspace.submissions as ProjectSubmissionRecord[];
          const matching = allSubs.filter((s) => s.projectSlug === projectSlug);
          setSubmissions(matching);
        }
      })
      .catch(() => {});
  }, [detail.locked, detail.locked ? "" : detail.project.slug, initialProjectSubmissions.length]);

  const liveProgression = useMemo<UnifiedProgrammeProgression | null>(() => {
    if (detail.locked) return null;
    const tasks = internshipTrack?.tasks ?? [];
    const taskSubs = internshipApplication?.task_submissions ?? [];
    const approvedTasksCount = tasks.filter(
      (t) => taskSubs.find((s) => s.taskId === t.id)?.status === "approved",
    ).length;

    const latestProjectStatus =
      submissions[0]?.status ?? detail.internshipEligibility.projectStatus;

    return computeUnifiedProgrammeProgression({
      enrolled: detail.enrolled || user?.role === "admin",
      completedLessonCount: detail.course.completedLessonCount,
      totalLessonCount: detail.course.lessonCount,
      quizPassed: detail.course.quizPassed,
      projectStatus: latestProjectStatus,
      hasInternshipTrack: Boolean(internshipTrack),
      totalInternshipTasks: tasks.length,
      approvedInternshipTasksCount: approvedTasksCount,
      internshipFinalApproved: Boolean(
        internshipApplication?.status === "completed" &&
          internshipApplication?.mentor_approved,
      ),
    });
  }, [
    detail,
    internshipTrack,
    internshipApplication,
    submissions,
    user?.role,
  ]);

  const jumpToStep = useCallback((key: ProgressionStepKey) => {
    setExpandedSteps((prev) => ({ ...prev, [key]: true }));
    if (typeof document !== "undefined") {
      requestAnimationFrame(() => {
        const el = document.getElementById(`roadmap-step-${key}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  }, []);

  const toggleStep = useCallback((key: ProgressionStepKey) => {
    setExpandedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelectLessonId = useCallback(
    (lessonId: string) => {
      setActiveLessonId(lessonId);
      if (detail.locked) return;
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          lastVisitedLessonId: lessonId,
          course: { ...prev.course, lastVisitedLessonId: lessonId },
        };
      });
      fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "visit_lesson", lessonId }),
      }).catch(() => {});
    },
    [detail.locked, detail.course.slug],
  );

  const handleSaveVideoProgress = useCallback(
    (lessonId: string, seconds: number) => {
      if (detail.locked) return;
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          videoProgressSeconds: {
            ...prev.videoProgressSeconds,
            [lessonId]: seconds,
          },
        };
      });
      fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_video_progress",
          lessonId,
          seconds,
        }),
      }).catch(() => {});
      setNotice("Video playback checkpoint saved.");
    },
    [detail.locked, detail.course.slug],
  );

  const toggleLessonComplete = async (lessonId: string) => {
    if (detail.locked) return;
    const current = detail.lessonProgress[lessonId]?.status ?? "not_started";
    const nextStatus = current === "completed" ? "not_started" : "completed";
    setBusyLessonId(lessonId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "lesson", lessonId, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not update lesson progress.");
        return;
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          lessonProgress: data.progress,
          course: data.summary ?? prev.course,
          internshipEligibility: data.internshipEligibility ?? prev.internshipEligibility,
        };
      });
      setNotice(
        nextStatus === "completed"
          ? "Lesson progress saved."
          : "Lesson marked incomplete.",
      );
      await refreshDetail();
    } finally {
      setBusyLessonId(null);
    }
  };

  const handleToggleExerciseComplete = async (lessonId: string, completed: boolean) => {
    if (detail.locked) return;
    setBusyExerciseLessonId(lessonId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_exercise", lessonId, completed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not update exercise completion.");
        return;
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          exerciseCompletions: data.exerciseCompletions ?? prev.exerciseCompletions,
          course: data.summary ?? prev.course,
        };
      });
      setNotice(
        completed
          ? "Practical exercise marked complete."
          : "Practical exercise marked incomplete.",
      );
      await refreshDetail();
    } finally {
      setBusyExerciseLessonId(null);
    }
  };

  const handleSubmitKnowledgeCheck = async (lessonId: string, selectedIndex: number) => {
    if (detail.locked) return;
    setBusyKnowledgeLessonId(lessonId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_knowledge_check", lessonId, selectedIndex }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not grade knowledge check.");
        return;
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          knowledgeCheckResults: data.knowledgeCheckResults ?? prev.knowledgeCheckResults,
        };
      });
      setNotice(
        data.result?.passed
          ? "Knowledge check verified! Explanation unlocked below."
          : "Answer recorded — review the explanation below and retry anytime.",
      );
    } finally {
      setBusyKnowledgeLessonId(null);
    }
  };

  const handleSubmitLessonQuiz = async (
    lessonId: string,
    answers: Record<string, number>,
  ) => {
    if (detail.locked) return;
    setBusyLessonQuizId(lessonId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_lesson_quiz", lessonId, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not grade lesson quiz.");
        return;
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          lessonQuizAttempts: data.lessonQuizAttempts ?? prev.lessonQuizAttempts,
        };
      });
      setNotice(
        data.attempt?.passed
          ? `Lesson quiz passed (${data.attempt.scorePercent}%). You can now mark this lesson complete.`
          : `Lesson quiz scored ${data.attempt?.scorePercent ?? 0}%. Review explanations and retry (70%+ needed).`,
      );
    } finally {
      setBusyLessonQuizId(null);
    }
  };

  const handleSubmitModuleQuiz = async (
    moduleId: string,
    answers: Record<string, number>,
  ) => {
    if (detail.locked) return;
    setBusyModuleQuizId(moduleId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_module_quiz", moduleId, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not grade module quiz.");
        return;
      }
      if (data.explanations) {
        setModuleQuizExplanations((prev) => ({
          ...prev,
          [moduleId]: data.explanations,
        }));
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          moduleQuizAttempts: data.moduleQuizAttempts ?? prev.moduleQuizAttempts,
          course: data.summary ?? prev.course,
        };
      });
      setNotice(
        data.attempt?.passed
          ? `Module checkpoint quiz passed (${data.attempt.scorePercent}%).`
          : `Module quiz scored ${data.attempt?.scorePercent ?? 0}%. Review explanations and retry.`,
      );
      await refreshDetail();
    } finally {
      setBusyModuleQuizId(null);
    }
  };

  const handleSubmitAssignment = async (assignmentId: string) => {
    if (detail.locked) return;
    const text = (assignmentTexts[assignmentId] ?? "").trim();
    const url = (assignmentUrls[assignmentId] ?? "").trim();
    if (text.length < 10) {
      setError("Write at least 10 characters explaining your assignment solution.");
      return;
    }
    setBusyAssignmentId(assignmentId);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_assignment",
          assignmentId,
          submissionText: text,
          artifactUrl: url,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not submit assignment.");
        return;
      }
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          assignmentSubmissions: data.assignmentSubmissions ?? prev.assignmentSubmissions,
        };
      });
      setNotice("Practice checkpoint saved.");
    } finally {
      setBusyAssignmentId(null);
    }
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (detail.locked) return;
    if (Object.keys(quizAnswers).length < detail.quiz.questions.length) {
      setError("Answer every quiz question before submitting for grading.");
      return;
    }
    setBusyQuiz(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/courses/${detail.course.slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_quiz",
          answers: quizAnswers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not submit quiz.");
        return;
      }
      if (data.explanations) setQuizExplanations(data.explanations);
      setDetail((prev) => {
        if (prev.locked) return prev;
        return {
          ...prev,
          quizAttempt: data.attempt,
          course: data.summary ?? prev.course,
          internshipEligibility: data.internshipEligibility ?? prev.internshipEligibility,
        };
      });
      setNotice(
        data.attempt?.passed
          ? `Assessment passed (${data.attempt.scorePercent}%). Your Final Project submission is now unlocked.`
          : `Assessment scored ${data.attempt?.scorePercent ?? 0}%. Review feedback and retake anytime.`,
      );
      await refreshDetail();
    } finally {
      setBusyQuiz(false);
    }
  };

  const handleStartProject = async () => {
    if (detail.locked) return;
    setSubmittingProject(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/workspace/learner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start_project",
          projectSlug: detail.project.slug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not start project.");
        return;
      }
      if (data.submission) {
        setSubmissions((prev) =>
          prev.some((s) => s.id === data.submission.id) ? prev : [data.submission, ...prev],
        );
      }
      await refreshDetail();
      jumpToStep("project_submitted");
      setNotice("Final Project started. Submit your live site and GitHub repository below when ready.");
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleSupportingFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).slice(0, 5);
    if (picked.length === 0) return;
    setSupportingFiles((prev) => {
      const merged = [...prev];
      for (const file of picked) {
        if (!merged.some((f) => f.name === file.name && f.sizeBytes === file.size)) {
          merged.push({
            name: file.name,
            sizeBytes: file.size,
            mimeType: file.type || "application/octet-stream",
          });
        }
      }
      return merged.slice(0, 5);
    });
  };

  const handleSubmitProject = async () => {
    if (detail.locked) return;
    if (!githubUrl.trim() || summary.trim().length < 10) {
      setError("Provide a valid GitHub repository URL and at least a 10-character project description.");
      throw new Error("Missing project fields");
    }
    const technologiesUsed = technologiesInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    setSubmittingProject(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/workspace/learner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_project",
          projectSlug: detail.project.slug,
          customProjectTitle: customProjectTitle.trim(),
          githubUrl: githubUrl.trim(),
          artifactUrl: githubUrl.trim(),
          deploymentUrl: deploymentUrl.trim(),
          presentationVideoUrl: presentationVideoUrl.trim(),
          technologiesUsed,
          supportingEvidence: supportingEvidence.trim(),
          supportingFiles,
          summary: summary.trim(),
          reflection: reflection.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not submit project.");
        throw new Error(data.error ?? "Submit failed");
      }
      if (data.submission) {
        setSubmissions((prev) => {
          const rest = prev.filter((s) => s.id !== data.submission.id);
          return [data.submission, ...rest];
        });
        void syncProjectSubmissionToFirestore({
          id: data.submission.id,
          projectSlug: detail.project.slug,
          pathwaySlug: data.submission.pathwaySlug,
          cohortName: data.submission.cohortName,
          learnerName: data.submission.learnerName,
          githubUrl: githubUrl.trim(),
          deploymentUrl: deploymentUrl.trim(),
          supportingEvidence: supportingEvidence.trim(),
          supportingFiles,
          summary: summary.trim(),
          reflection: reflection.trim(),
        });
      }
      setSummary("");
      setReflection("");
      setSupportingFiles([]);
      await refreshDetail();
      setNotice("Final Project submitted for administrator review.");
    } finally {
      setSubmittingProject(false);
    }
  };

  const course = detail.course;

  /* LOCKED / UNASSIGNED VIEW — zero syllabus/curriculum leak */
  if (detail.locked) {
    return (
      <div className="mx-auto max-w-[820px] px-6 pb-24 pt-32 text-foreground">
        <div className="tgl-glass rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300">
            <Lock size={20} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
            Course Access Restricted — Contact your Flowgrid administrator
          </h1>
          <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
            {course.title} is currently not assigned to your intern account. Ask your Flowgrid administrator to enable access.
          </p>
          <div className="pt-2">
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-medium text-primary-foreground"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Back to My Learning
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* UNLOCKED UNIFIED COURSE WORKSPACE */
  const progression = liveProgression!;

  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-6 pb-24 pt-28 text-foreground md:px-12 md:pt-34">
      <LearningWorkspaceHeader
        course={course}
        progression={progression}
        enrolledAt={enrolledAt}
        onContinueLearning={() => {
          jumpToStep(progression.currentStep.key);
          if (
            progression.currentStep.key === "learning_modules" &&
            !activeLessonId &&
            !detail.locked
          ) {
            const fallback =
              detail.lastVisitedLessonId ?? detail.modules[0]?.lessons[0]?.id ?? "";
            if (fallback) setActiveLessonId(fallback);
          }
        }}
      />

      {notice && (
        <p
          role="status"
          className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-200"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-800 dark:text-rose-200"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="min-w-0">
          <LearningRoadmap
            detail={detail}
            progression={progression}
            expandedSteps={expandedSteps}
            onToggleStep={toggleStep}
            onJumpToStep={jumpToStep}
            enrolledAt={enrolledAt}
            completedOn={completedOn}
            internshipTrack={internshipTrack}
            internshipApplication={internshipApplication}
            activeLessonId={activeLessonId}
            onSelectLessonId={handleSelectLessonId}
            busyLessonId={busyLessonId}
            onToggleLessonComplete={toggleLessonComplete}
            busyExerciseLessonId={busyExerciseLessonId}
            onToggleExerciseComplete={handleToggleExerciseComplete}
            busyKnowledgeLessonId={busyKnowledgeLessonId}
            onSubmitKnowledgeCheck={handleSubmitKnowledgeCheck}
            busyLessonQuizId={busyLessonQuizId}
            onSubmitLessonQuiz={handleSubmitLessonQuiz}
            onSaveVideoProgress={handleSaveVideoProgress}
            busyModuleQuizId={busyModuleQuizId}
            moduleQuizExplanations={moduleQuizExplanations}
            onSubmitModuleQuiz={handleSubmitModuleQuiz}
            assignmentTexts={assignmentTexts}
            assignmentUrls={assignmentUrls}
            busyAssignmentId={busyAssignmentId}
            onAssignmentTextChange={(id, val) =>
              setAssignmentTexts((prev) => ({ ...prev, [id]: val }))
            }
            onAssignmentUrlChange={(id, val) =>
              setAssignmentUrls((prev) => ({ ...prev, [id]: val }))
            }
            onSubmitAssignment={handleSubmitAssignment}
            quizAnswers={quizAnswers}
            quizExplanations={quizExplanations}
            busyQuiz={busyQuiz}
            onQuizAnswerChange={(questionId, optIdx) =>
              setQuizAnswers((prev) => ({ ...prev, [questionId]: optIdx }))
            }
            onSubmitQuiz={handleSubmitQuiz}
            submissions={submissions}
            customProjectTitle={customProjectTitle}
            githubUrl={githubUrl}
            deploymentUrl={deploymentUrl}
            presentationVideoUrl={presentationVideoUrl}
            technologiesInput={technologiesInput}
            supportingEvidence={supportingEvidence}
            supportingFiles={supportingFiles}
            summary={summary}
            reflection={reflection}
            submittingProject={submittingProject}
            onCustomProjectTitleChange={setCustomProjectTitle}
            onGithubUrlChange={setGithubUrl}
            onDeploymentUrlChange={setDeploymentUrl}
            onPresentationVideoUrlChange={setPresentationVideoUrl}
            onTechnologiesInputChange={setTechnologiesInput}
            onSupportingEvidenceChange={setSupportingEvidence}
            onSupportingFilesChange={handleSupportingFilesChange}
            onRemoveSupportingFile={(name) =>
              setSupportingFiles((prev) => prev.filter((f) => f.name !== name))
            }
            onSummaryChange={setSummary}
            onReflectionChange={setReflection}
            onStartProject={() => void handleStartProject()}
            onSubmitProject={handleSubmitProject}
            onRefreshWorkspace={refreshDetail}
          />
        </div>

        <WorkspaceProgressSidebar
          progression={progression}
          completedLessons={course.completedLessonCount}
          totalLessons={course.lessonCount}
          quizPassed={course.quizPassed}
          onSelectStep={jumpToStep}
        />
      </div>
    </div>
  );
}
