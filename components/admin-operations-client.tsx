"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FolderGit2,
  KeyRound,
  Layers3,
  PencilLine,
  Plus,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { CourseContentStudio } from "@/components/admin/CourseContentStudio";
import { DEFAULT_COURSE_ID } from "@/lib/courses/catalog";
import {
  formatProjectStatusLabel,
  type CohortRecord,
  type ProjectSubmissionRecord,
  type ProjectSubmissionStatus,
} from "@/lib/learning-workspace-types";
import type { PublicCourseSummary } from "@/lib/courses/store";
import { syncCourseToFirestore, syncMentorReviewToFirestore } from "@/lib/firebase/firestore-sync";
import type { AdminSection } from "@/app/admin/page";

type AdminInternRow = {
  id: string;
  name: string;
  email: string;
  cohort: string;
  status: "active" | "inactive";
  mustChangePassword?: boolean;
  assignedCourseIds: string[];
  assignedCourseCount: number;
  averageProgressPercent: number;
  completedLessonsCount: number;
  courseProgress?: Array<{
    courseId: string;
    courseSlug: string;
    title: string;
    progressPercent: number;
    completedLessonCount: number;
    lessonCount: number;
    quizPassed: boolean;
  }>;
};

export function AdminOperationsClient({
  adminName = "Gokul Raj",
  initialSection = "overview",
  initialCourses = [],
  initialCohorts = [],
  initialSubmissions = [],
  initialUsers = [],
}: {
  adminName?: string;
  initialSection?: AdminSection;
  initialCourses?: PublicCourseSummary[];
  initialCohorts?: CohortRecord[];
  initialSubmissions?: ProjectSubmissionRecord[];
  initialUsers?: Array<{ id: string; name: string; email: string; role: string; cohort: string }>;
}) {
  const [section, setSection] = useState<AdminSection>(initialSection);
  const [cohorts, setCohorts] = useState<CohortRecord[]>(initialCohorts);
  const [interns, setInterns] = useState<AdminInternRow[]>([]);
  const [submissions, setSubmissions] = useState<ProjectSubmissionRecord[]>(initialSubmissions);
  const [users, setUsers] = useState(initialUsers);
  const [courses, setCourses] = useState<PublicCourseSummary[]>(initialCourses);

  // Course editing fields
  const [courseProjectTitles, setCourseProjectTitles] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialCourses) map[c.id] = c.projectTitle ?? "";
    return map;
  });
  const [courseRequirements, setCourseRequirements] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const c of initialCourses) map[c.id] = (c.completionRequirements ?? []).join("\n");
    return map;
  });
  const [moduleTitles, setModuleTitles] = useState<Record<string, string>>({});
  const [announcementTitles, setAnnouncementTitles] = useState<Record<string, string>>({});
  const [announcementBodies, setAnnouncementBodies] = useState<Record<string, string>>({});

  // Intern creation state
  const [internName, setInternName] = useState("");
  const [internEmail, setInternEmail] = useState("");
  const [internPassword, setInternPassword] = useState("");
  const [internCohort, setInternCohort] = useState("Flowgrid Creative Web Cohort");
  const [assignDefaultCourse, setAssignDefaultCourse] = useState(true);
  const [internSearch, setInternSearch] = useState("");
  const [tempPasswords, setTempPasswords] = useState<Record<string, string>>({});
  const [busyInternId, setBusyInternId] = useState<string | null>(null);

  // Cohort creation state
  const [cohortName, setCohortName] = useState("");
  const [mentorName, setMentorName] = useState(adminName);
  const [mentorEmail, setMentorEmail] = useState("gokulrajmisox@gmail.com");

  // Project review state
  const [queueFilter, setQueueFilter] = useState<"all" | ProjectSubmissionStatus>("all");
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [busyReviewId, setBusyReviewId] = useState<string | null>(null);

  const [activeStudioCourseId, setActiveStudioCourseId] = useState<string | null>(null);
  const [busyCourseId, setBusyCourseId] = useState<string | null>(null);
  const [reportSummary, setReportSummary] = useState<{
    totalInterns: number;
    activeInterns: number;
    averageCompletionPercent: number;
    approvedSubmissions: number;
    totalSubmissions: number;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadWorkspaceAdmin = useCallback(async () => {
    const [wsRes, coursesRes, reportsRes, internsRes] = await Promise.all([
      fetch("/api/workspace/admin", { cache: "no-store" }),
      fetch("/api/courses?all=true", { cache: "no-store" }),
      fetch("/api/admin/reports", { cache: "no-store" }),
      fetch("/api/admin/interns", { cache: "no-store" }),
    ]);

    if (wsRes.ok) {
      const data = await wsRes.json();
      setCohorts(data.cohorts ?? []);
      setUsers(data.users ?? []);
      if (data.submissions) setSubmissions(data.submissions);
    }

    if (internsRes.ok) {
      const iData = await internsRes.json();
      setInterns(iData.interns ?? []);
    }

    if (reportsRes.ok) {
      const rData = await reportsRes.json();
      if (rData.summary) setReportSummary(rData.summary);
    }

    if (coursesRes.ok) {
      const courseData = await coursesRes.json();
      const loadedCourses = (courseData.courses ?? []) as PublicCourseSummary[];
      setCourses(loadedCourses);
      const projectMap: Record<string, string> = {};
      const reqMap: Record<string, string> = {};
      for (const c of loadedCourses) {
        projectMap[c.id] = c.projectTitle ?? "";
        reqMap[c.id] = (c.completionRequirements ?? []).join("\n");
      }
      setCourseProjectTitles(projectMap);
      setCourseRequirements(reqMap);
    }
  }, []);

  useEffect(() => {
    void loadWorkspaceAdmin();
  }, [loadWorkspaceAdmin]);

  const handleCreateIntern = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyInternId("create");
    setNotice("");
    setError("");
    try {
      const assignedCourseIds = assignDefaultCourse
        ? [courses[0]?.id ?? DEFAULT_COURSE_ID]
        : [];
      const res = await fetch("/api/admin/interns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: internName,
          email: internEmail,
          password: internPassword,
          cohort: internCohort,
          assignedCourseIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create intern account.");
        return;
      }
      setInternName("");
      setInternEmail("");
      setInternPassword("");
      setNotice(
        `Intern "${data.intern.name}" created (${assignDefaultCourse ? "assigned Creative Web Development" : "unassigned"}).`,
      );
      await loadWorkspaceAdmin();
    } finally {
      setBusyInternId(null);
    }
  };

  const handleUpdateIntern = async (
    internId: string,
    payload: {
      status?: "active" | "inactive";
      assignedCourseIds?: string[];
      resetPassword?: string;
    },
    successMsg: string,
  ) => {
    setBusyInternId(internId);
    setNotice("");
    setError("");
    try {
      const res = await fetch(`/api/admin/interns/${encodeURIComponent(internId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not update intern.");
        return;
      }
      if (payload.resetPassword) {
        setTempPasswords((prev) => ({ ...prev, [internId]: "" }));
      }
      setNotice(successMsg);
      await loadWorkspaceAdmin();
    } finally {
      setBusyInternId(null);
    }
  };

  const handleReviewSubmission = async (
    submissionId: string,
    decision: "under_review" | "approved" | "revision_required",
  ) => {
    const feedback =
      feedbackDrafts[submissionId]?.trim() ||
      (decision === "approved"
        ? "Approved flagship interactive website, animation craft, and deployment."
        : decision === "under_review"
          ? "Administrator is currently reviewing the live deployment and source code."
          : "Improvements requested: please review feedback notes and resubmit.");
    setBusyReviewId(submissionId);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/workspace/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "review_submission",
          submissionId,
          decision,
          mentorFeedback: feedback,
          mentorName: adminName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Review update failed.");
        return;
      }
      const targetSub = submissions.find((s) => s.id === submissionId);
      if (targetSub) {
        void syncMentorReviewToFirestore({
          submissionId,
          studentUid: targetSub.userId,
          projectSlug: targetSub.projectSlug,
          decision,
          mentorFeedback: feedback,
          mentorName: adminName,
        });
      }
      setSubmissions(data.submissions ?? []);
      setNotice(`Project marked "${formatProjectStatusLabel(decision)}".`);
      await loadWorkspaceAdmin();
    } finally {
      setBusyReviewId(null);
    }
  };

  const handleCreateCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    setError("");
    const res = await fetch("/api/workspace/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cohortName,
        pathwaySlug: "creative-web-development",
        mentorName,
        mentorEmail,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not create cohort.");
      return;
    }
    setCohorts((prev) => [data.cohort, ...prev]);
    setCohortName("");
    setNotice(`Cohort "${data.cohort.name}" created.`);
  };

  const handleSaveCourse = async (course: PublicCourseSummary, togglePublish?: boolean) => {
    setBusyCourseId(course.id);
    setNotice("");
    setError("");
    try {
      const newModuleTitle = moduleTitles[course.id]?.trim();
      const newAnnouncementTitle = announcementTitles[course.id]?.trim();
      const newAnnouncementBody = announcementBodies[course.id]?.trim();
      const editedProjectTitle = courseProjectTitles[course.id]?.trim();
      const parsedRequirements = (courseRequirements[course.id] ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length >= 3);

      const res = await fetch("/api/courses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          pricePaise: 0,
          isPublished: togglePublish ? !course.isPublished : course.isPublished,
          ...(editedProjectTitle ? { projectTitle: editedProjectTitle } : {}),
          ...(parsedRequirements.length > 0 ? { completionRequirements: parsedRequirements } : {}),
          ...(newModuleTitle ? { newModuleTitle } : {}),
          ...(newAnnouncementTitle && newAnnouncementBody
            ? { newAnnouncementTitle, newAnnouncementBody }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not update course configuration.");
        return;
      }
      if (newModuleTitle) setModuleTitles((prev) => ({ ...prev, [course.id]: "" }));
      if (newAnnouncementTitle && newAnnouncementBody) {
        setAnnouncementTitles((prev) => ({ ...prev, [course.id]: "" }));
        setAnnouncementBodies((prev) => ({ ...prev, [course.id]: "" }));
      }
      void syncCourseToFirestore({
        id: course.id,
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        category: course.category,
        level: course.level,
        pricePaise: 0,
        currency: "INR",
        estimatedHours: course.estimatedHours,
        linkedInternshipSlug: course.linkedInternshipSlug,
        isPublished: togglePublish ? !course.isPublished : course.isPublished,
      });
      setNotice(`Updated "${course.title}".`);
      await loadWorkspaceAdmin();
    } finally {
      setBusyCourseId(null);
    }
  };

  const filteredInterns = useMemo(() => {
    const q = internSearch.trim().toLowerCase();
    if (!q) return interns;
    return interns.filter((i) =>
      `${i.name} ${i.email} ${i.cohort} ${i.status}`.toLowerCase().includes(q),
    );
  }, [interns, internSearch]);

  const filteredSubmissions = useMemo(
    () =>
      queueFilter === "all"
        ? submissions
        : submissions.filter((s) => s.status === queueFilter),
    [submissions, queueFilter],
  );

  const courseTargetId = courses[0]?.id ?? DEFAULT_COURSE_ID;

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Flowgrid Admin operational areas"
        className="flex flex-wrap gap-2 border-b border-border pb-4"
      >
        {[
          { id: "overview" as const, label: "Overview & Analytics" },
          { id: "interns" as const, label: `Intern Access (${interns.length})` },
          { id: "reviews" as const, label: `Final Project Reviews (${submissions.length})` },
          { id: "curriculum" as const, label: "Creative Web Curriculum" },
        ].map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={section === item.id}
            onClick={() => setSection(item.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              section === item.id
                ? "bg-primary text-primary-foreground"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-200"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200"
        >
          {error}
        </p>
      )}

      {/* TAB 1: OVERVIEW */}
      {section === "overview" && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Real-time Flowgrid intern onboarding, Creative Web Development completion, and Final Project review operations.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSection("reviews")}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:border-foreground/30"
              >
                <FolderGit2 size={13} aria-hidden="true" />
                Inspect Project Queue
              </button>
              <a
                href="/api/admin/reports?format=csv"
                download="flowgrid-learning-analytics.csv"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-foreground hover:opacity-90"
              >
                <Download size={13} aria-hidden="true" />
                Export CSV Analytics
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="tgl-glass rounded-2xl p-5">
              <p className="text-[11px] text-muted-foreground">Authorized Interns</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
                {reportSummary?.activeInterns ?? interns.filter((i) => i.status === "active").length}
                <span className="text-sm font-normal text-muted-foreground">
                  /{reportSummary?.totalInterns ?? interns.length}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Active intern accounts
              </p>
            </div>
            <div className="tgl-glass rounded-2xl p-5">
              <p className="text-[11px] text-muted-foreground">Avg Course Progress</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-accent">
                {reportSummary?.averageCompletionPercent ?? 0}%
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Across assigned interns
              </p>
            </div>
            <div className="tgl-glass rounded-2xl p-5">
              <p className="text-[11px] text-muted-foreground">Final Projects Approved</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-300">
                {reportSummary?.approvedSubmissions ?? 0}/
                {reportSummary?.totalSubmissions ?? submissions.length}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Live interactive sites
              </p>
            </div>
            <div className="tgl-glass rounded-2xl p-5">
              <p className="text-[11px] text-muted-foreground">Curriculum Depth</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">
                {courses[0]?.moduleCount ?? 8} / {courses[0]?.lessonCount ?? 37}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Modules / verified lessons
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
            <section className="tgl-glass rounded-2xl p-6">
              <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
                <Layers3 size={15} className="text-[var(--accent)]" aria-hidden="true" />
                <span>Intern Cohorts ({cohorts.length})</span>
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                {cohorts.map((cohort) => (
                  <div
                    key={cohort.id}
                    className="tgl-subsurface flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
                  >
                    <div>
                      <p className="font-medium text-foreground">{cohort.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Lead: {cohort.mentorName} ({cohort.mentorEmail})
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-muted-foreground">
                      {cohort.learnerCount} interns
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Staff &amp; Directory ({users.length})
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {users.slice(0, 6).map((u) => (
                    <div key={u.id} className="tgl-subsurface rounded-xl p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-foreground">{u.name}</p>
                        <span className="capitalize font-medium text-[var(--accent)]">{u.role}</span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{u.email}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <form
              onSubmit={handleCreateCohort}
              className="tgl-glass self-start rounded-2xl p-6"
            >
              <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
                <Plus size={15} className="text-[var(--accent)]" aria-hidden="true" />
                <span>Create intern cohort</span>
              </h2>
              <div className="mt-4 space-y-3 text-xs">
                <label className="block text-muted-foreground">
                  Cohort name
                  <input
                    required
                    value={cohortName}
                    onChange={(e) => setCohortName(e.target.value)}
                    placeholder="e.g. Summer Creative Engineering"
                    className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
                <label className="block text-muted-foreground">
                  Assigned lead name
                  <input
                    required
                    value={mentorName}
                    onChange={(e) => setMentorName(e.target.value)}
                    placeholder="Lead name"
                    className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
                <label className="block text-muted-foreground">
                  Lead email
                  <input
                    type="email"
                    required
                    value={mentorEmail}
                    onChange={(e) => setMentorEmail(e.target.value)}
                    placeholder="gokulrajmisox@gmail.com"
                    className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full rounded-full bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground"
                >
                  Create cohort
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: INTERN ACCESS MANAGER */}
      {section === "interns" && (
        <div className="grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <section className="tgl-glass rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
                  <Users size={15} className="text-[var(--accent)]" aria-hidden="true" />
                  <span>Authorized Intern Accounts ({filteredInterns.length})</span>
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Toggle active access, assign or revoke Creative Web Development, and issue temporary passwords.
                </p>
              </div>
              <input
                type="search"
                value={internSearch}
                onChange={(e) => setInternSearch(e.target.value)}
                placeholder="Search intern name or email..."
                aria-label="Search intern accounts"
                className="h-9 w-56 rounded-full border border-border bg-input px-3.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-3 text-xs">
              {filteredInterns.map((intern) => {
                const hasCourse = intern.assignedCourseIds.includes(courseTargetId);
                return (
                  <article
                    key={intern.id}
                    className="tgl-subsurface rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{intern.name}</p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              intern.status === "active"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            }`}
                          >
                            {intern.status === "active" ? "Active" : "Inactive"}
                          </span>
                          {intern.mustChangePassword && (
                            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                              Password reset pending
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {intern.email} · {intern.cohort}
                        </p>
                      </div>

                      <div className="text-right font-mono text-[11px] tabular-nums">
                        <p className="font-semibold text-accent">
                          {intern.averageProgressPercent}% complete
                        </p>
                        <p className="text-muted-foreground">
                          {intern.completedLessonsCount} lessons done
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <button
                        type="button"
                        disabled={busyInternId === intern.id}
                        onClick={() =>
                          void handleUpdateIntern(
                            intern.id,
                            {
                              assignedCourseIds: hasCourse ? [] : [courseTargetId],
                            },
                            hasCourse
                              ? `Unassigned Creative Web Development from ${intern.name}.`
                              : `Assigned Creative Web Development to ${intern.name}.`,
                          )
                        }
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-colors ${
                          hasCourse
                            ? "border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "bg-accent text-accent-foreground"
                        }`}
                      >
                        <ShieldCheck size={12} aria-hidden="true" />
                        {hasCourse ? "Course Assigned (Click to Revoke)" : "Assign Creative Web Course"}
                      </button>

                      <button
                        type="button"
                        disabled={busyInternId === intern.id}
                        onClick={() =>
                          void handleUpdateIntern(
                            intern.id,
                            { status: intern.status === "active" ? "inactive" : "active" },
                            `Marked ${intern.name} ${intern.status === "active" ? "inactive" : "active"}.`,
                          )
                        }
                        className="inline-flex min-h-9 items-center rounded-full border border-border bg-card px-3.5 py-1.5 font-medium text-foreground hover:border-foreground/30"
                      >
                        {intern.status === "active" ? "Deactivate" : "Activate"}
                      </button>

                      <div className="ml-auto flex flex-wrap items-center gap-1.5">
                        <input
                          type="password"
                          minLength={8}
                          value={tempPasswords[intern.id] ?? ""}
                          onChange={(e) =>
                            setTempPasswords((prev) => ({
                              ...prev,
                              [intern.id]: e.target.value,
                            }))
                          }
                          placeholder="New temp password (8+ chars)"
                          className="h-9 w-44 rounded-full border border-border bg-input px-3 text-xs text-foreground placeholder:text-muted-foreground"
                        />
                        <button
                          type="button"
                          disabled={
                            busyInternId === intern.id ||
                            (tempPasswords[intern.id]?.length ?? 0) < 8
                          }
                          onClick={() =>
                            void handleUpdateIntern(
                              intern.id,
                              { resetPassword: tempPasswords[intern.id] },
                              `Issued temporary password for ${intern.name}. They will be required to change it at next login.`,
                            )
                          }
                          className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 font-medium text-foreground disabled:opacity-45"
                        >
                          <KeyRound size={12} aria-hidden="true" />
                          Reset Password
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredInterns.length === 0 && (
                <p className="text-muted-foreground">
                  No intern accounts yet. Create an authorized Flowgrid intern account using the form on the right.
                </p>
              )}
            </div>
          </section>

          <form
            onSubmit={handleCreateIntern}
            className="tgl-glass self-start rounded-2xl p-6 text-xs"
          >
            <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
              <UserPlus size={15} className="text-[var(--accent)]" aria-hidden="true" />
              <span>Create Intern Account</span>
            </h2>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Public self-signup is disabled. Only administrator-created interns can sign in.
            </p>
            <div className="mt-4 space-y-3">
              <label className="block text-muted-foreground">
                Full name
                <input
                  required
                  minLength={2}
                  value={internName}
                  onChange={(e) => setInternName(e.target.value)}
                  placeholder="e.g. Aarav Nair"
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground"
                />
              </label>
              <label className="block text-muted-foreground">
                Intern email
                <input
                  required
                  type="email"
                  value={internEmail}
                  onChange={(e) => setInternEmail(e.target.value)}
                  placeholder="intern@flowgrid.io"
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground"
                />
              </label>
              <label className="block text-muted-foreground">
                Initial temporary password (8+ chars)
                <input
                  required
                  minLength={8}
                  type="password"
                  value={internPassword}
                  onChange={(e) => setInternPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground placeholder:text-muted-foreground"
                />
              </label>
              <label className="block text-muted-foreground">
                Cohort
                <input
                  value={internCohort}
                  onChange={(e) => setInternCohort(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-input px-3 text-foreground"
                />
              </label>
              <label className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3 text-foreground">
                <input
                  type="checkbox"
                  checked={assignDefaultCourse}
                  onChange={(e) => setAssignDefaultCourse(e.target.checked)}
                />
                <span>Assign Creative Web Development Academy immediately</span>
              </label>
              <button
                type="submit"
                disabled={busyInternId === "create"}
                className="w-full rounded-full bg-accent px-4 py-2.5 font-medium text-accent-foreground disabled:opacity-50"
              >
                {busyInternId === "create" ? "Creating account..." : "Create Authorized Intern"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: FINAL PROJECT REVIEWS */}
      {section === "reviews" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-foreground">
                Final Interactive Website Review Queue
              </h2>
              <p className="text-xs text-muted-foreground">
                Open live deployments, inspect GitHub code, post creative direction feedback, and update submission status.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter submissions">
              {(
                [
                  "all",
                  "submitted",
                  "under_review",
                  "approved",
                  "revision_required",
                ] as const
              ).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setQueueFilter(status)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                    queueFilter === status
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {status === "all" ? "All" : formatProjectStatusLabel(status)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredSubmissions.map((sub) => (
              <article key={sub.id} className="tgl-glass rounded-2xl p-6 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-[var(--accent)]">
                      {sub.learnerName} ({sub.learnerEmail}) · {sub.cohortName}
                    </p>
                    <h3 className="text-base font-semibold text-foreground">
                      {sub.customProjectTitle || sub.projectTitle}
                    </h3>
                    {sub.technologiesUsed && sub.technologiesUsed.length > 0 && (
                      <p className="text-[11px] font-medium text-accent">
                        Stack: {sub.technologiesUsed.join(" · ")}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-4 text-[11px]">
                      {sub.deploymentUrl && (
                        <a
                          href={sub.deploymentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                        >
                          Live Website <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      )}
                      {(sub.githubUrl || sub.artifactUrl) && (
                        <a
                          href={sub.githubUrl || sub.artifactUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-muted-foreground hover:text-foreground hover:underline"
                        >
                          GitHub Repo <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      )}
                      {sub.presentationVideoUrl && (
                        <a
                          href={sub.presentationVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                        >
                          Presentation Video <ExternalLink size={11} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                      sub.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : sub.status === "revision_required"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "bg-accent/12 text-accent"
                    }`}
                  >
                    {formatProjectStatusLabel(sub.status)}
                  </span>
                </div>

                <p className="mt-3 leading-5 text-muted-foreground">{sub.summary}</p>
                {sub.supportingEvidence && (
                  <p className="mt-1.5 text-muted-foreground">Notes: {sub.supportingEvidence}</p>
                )}
                {sub.reflection && (
                  <p className="mt-1.5 text-muted-foreground">Intern note: {sub.reflection}</p>
                )}
                {sub.mentorFeedback && (
                  <div className="tgl-subsurface mt-3 rounded-xl p-3 text-foreground/85">
                    Previous feedback ({sub.mentorName}): {sub.mentorFeedback}
                  </div>
                )}

                <div className="mt-4 space-y-3 border-t border-border pt-4">
                  <textarea
                    rows={2}
                    value={feedbackDrafts[sub.id] ?? ""}
                    onChange={(e) =>
                      setFeedbackDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                    }
                    placeholder="Write review feedback on visual craft, motion physics, Three.js FPS, or accessibility..."
                    className="w-full rounded-xl border border-border bg-input px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyReviewId === sub.id}
                      onClick={() => void handleReviewSubmission(sub.id, "under_review")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs text-foreground transition-colors hover:bg-muted/40 disabled:opacity-45"
                    >
                      <Eye size={13} aria-hidden="true" /> Mark Under Review
                    </button>
                    <button
                      type="button"
                      disabled={busyReviewId === sub.id}
                      onClick={() => void handleReviewSubmission(sub.id, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground disabled:opacity-45"
                    >
                      <CheckCircle2 size={13} aria-hidden="true" /> Approve Project
                    </button>
                    <button
                      type="button"
                      disabled={busyReviewId === sub.id}
                      onClick={() => void handleReviewSubmission(sub.id, "revision_required")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 px-4 py-2 text-xs text-amber-700 transition-colors hover:bg-amber-500/10 disabled:opacity-45 dark:text-amber-200"
                    >
                      <RotateCcw size={13} aria-hidden="true" /> Request Improvements
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {filteredSubmissions.length === 0 && (
              <div className="tgl-glass rounded-2xl p-8 text-center text-xs text-muted-foreground">
                No Final Project submissions match the active status filter.
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: SINGLE COURSE CURRICULUM STUDIO */}
      {section === "curriculum" && (
        <section className="space-y-6">
          {activeStudioCourseId && (
            <CourseContentStudio
              courseId={activeStudioCourseId}
              onClose={() => setActiveStudioCourseId(null)}
              onStudioMutated={loadWorkspaceAdmin}
            />
          )}

          {courses.map((course) => (
            <article key={course.id} className="tgl-glass rounded-2xl p-6 text-xs space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-medium text-[var(--accent)]">
                    {course.category} · {course.moduleCount} modules · {course.lessonCount} lessons ·{" "}
                    {course.isPublished ? "Published" : "Hidden"}
                    {course.hasDraftChanges ? " · Draft changes staged" : ""}
                  </p>
                  <h2 className="mt-1 text-lg font-medium text-foreground">{course.title}</h2>
                  <p className="mt-1 text-muted-foreground">{course.subtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveStudioCourseId(course.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
                  >
                    <PencilLine size={12} aria-hidden="true" />
                    Open Content Studio
                  </button>
                  <button
                    type="button"
                    disabled={busyCourseId === course.id}
                    onClick={() => void handleSaveCourse(course, true)}
                    className="rounded-full border border-border px-3.5 py-2 text-xs text-foreground transition-colors hover:bg-muted/40"
                  >
                    {course.isPublished ? "Hide" : "Publish"}
                  </button>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="rounded-full border border-border px-3.5 py-2 font-medium text-[var(--accent)] hover:border-foreground/30"
                  >
                    Open Workspace
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <label className="block text-muted-foreground">
                  Final project title
                  <input
                    type="text"
                    value={courseProjectTitles[course.id] ?? ""}
                    onChange={(e) =>
                      setCourseProjectTitles((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground"
                  />
                </label>
                <label className="block text-muted-foreground">
                  Quick add new module title
                  <input
                    type="text"
                    placeholder="e.g. Module 9: Advanced Shaders Lab"
                    value={moduleTitles[course.id] ?? ""}
                    onChange={(e) =>
                      setModuleTitles((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground"
                  />
                </label>
              </div>

              <label className="block text-muted-foreground">
                Completion requirements (one per line)
                <textarea
                  rows={3}
                  value={courseRequirements[course.id] ?? ""}
                  onChange={(e) =>
                    setCourseRequirements((prev) => ({
                      ...prev,
                      [course.id]: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-xs text-foreground"
                />
              </label>

              <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <label className="block text-muted-foreground">
                  Post announcement title
                  <input
                    type="text"
                    placeholder="Announcement headline"
                    value={announcementTitles[course.id] ?? ""}
                    onChange={(e) =>
                      setAnnouncementTitles((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground"
                  />
                </label>
                <label className="block text-muted-foreground">
                  Announcement message
                  <input
                    type="text"
                    placeholder="Optional details for assigned interns..."
                    value={announcementBodies[course.id] ?? ""}
                    onChange={(e) =>
                      setAnnouncementBodies((prev) => ({
                        ...prev,
                        [course.id]: e.target.value,
                      }))
                    }
                    className="mt-1 h-9 w-full rounded-lg border border-border bg-input px-3 text-xs text-foreground"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={busyCourseId === course.id}
                onClick={() => void handleSaveCourse(course, false)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-5 py-2 font-medium text-primary-foreground disabled:opacity-45"
              >
                Save Curriculum Settings
              </button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
