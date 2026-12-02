import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { isPrivilegedStaffEmail, PRIMARY_ADMIN_EMAIL } from "@/lib/auth/access";
import {
  isAuthorizedFlowgridEmail,
  listInternAccounts,
} from "@/lib/auth/intern-store";
import {
  getAdminFirestore,
  getAuthenticatedFirebaseActor,
  isFirestoreConfigured,
} from "@/lib/firebase/server";
import { listCoursesCatalog } from "@/lib/courses/store";
import {
  DEFAULT_EMAIL_TEMPLATES,
  type EmailTemplateDefinition,
  type EmailTemplateKey,
} from "@/lib/email/templates";
import { dispatchLifecycleEmail, type EmailDeliveryRecord } from "@/lib/email/provider";
import {
  checkAllInternshipTasksApproved,
  type InternshipTaskDefinition,
  type InternshipTaskSubmission,
} from "@/lib/internships/eligibility";

export { isFirestoreConfigured };

function cleanForFirestore<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function safeFirestoreDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120) || randomUUID();
}

export type InternshipRecord = {
  id: string;
  slug: string;
  title: string;
  track: string;
  description: string;
  duration_weeks: number;
  required_course_slug?: string | null;
  required_project_slug?: string | null;
  require_project_approval?: boolean;
  tasks?: InternshipTaskDefinition[];
  is_published: boolean;
  created_at: string;
};

export type InternshipApplicationRecord = {
  id: string;
  user_id: string;
  internship_id: string;
  applicant_name: string;
  applicant_email: string;
  motivation: string;
  portfolio_url: string | null;
  status: "applied" | "accepted" | "in_progress" | "completed" | "withdrawn";
  course_id?: string | null;
  submission_url: string | null;
  submission_summary: string | null;
  task_submissions?: InternshipTaskSubmission[];
  final_evaluation_notes?: string | null;
  final_score_label?: string | null;
  assessment_passed: boolean;
  mentor_approved: boolean;
  mentor_approved_by: string | null;
  mentor_notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SandboxUser = {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin";
  isSandbox: boolean;
  mustChangePassword?: boolean;
};

export const DEMO_STUDENT_ID = "00000000-0000-4000-8000-000000000101";
export const DEMO_GRADUATE_ID = "00000000-0000-4000-8000-000000000102";
export const DEMO_ADMIN_ID = "00000000-0000-4000-8000-000000000001";

type MemoryStore = {
  internships: InternshipRecord[];
  applications: InternshipApplicationRecord[];
  emailTemplates: EmailTemplateDefinition[];
  emailLogs: EmailDeliveryRecord[];
  sandboxDisplayNamesByUserId: Record<string, string>;
};

const globalStore = globalThis as unknown as { __fgPortalStore?: MemoryStore };

function createSeedStore(): MemoryStore {
  const now = "2026-11-10T09:00:00.000Z";
  const intern1Id = "11111111-1111-4111-8111-111111111101";
  const intern2Id = "11111111-1111-4111-8111-111111111102";
  const intern3Id = "11111111-1111-4111-8111-111111111103";

  return {
    internships: [
      {
        id: intern1Id,
        slug: "full-stack-product-engineering",
        title: "Full-Stack Product Engineering Track",
        track: "Engineering",
        description:
          "Build production web modules, API workflows, and accessible user interfaces with mentor code reviews and structured engineering tasks.",
        duration_weeks: 8,
        required_course_slug: "web-architecture-systems",
        required_project_slug: "accessible-learning-portfolio",
        require_project_approval: true,
        tasks: [
          {
            id: "task-fs-1",
            title: "Task 1: Typed Route Boundary & Schema Audit",
            brief: "Submit a repository PR implementing Zod input validation and clean 400/403 status handling on two workspace routes.",
            deadlineLabel: "Week 2",
            deliverableFormat: "GitHub PR or branch URL",
          },
          {
            id: "task-fs-2",
            title: "Task 2: Accessible Production Dashboard Module",
            brief: "Build a keyboard-accessible multi-state workflow tested at 1440px desktop and 390px mobile viewports.",
            deadlineLabel: "Week 5",
            deliverableFormat: "Deployed demo URL + test notes",
          },
        ],
        is_published: true,
        created_at: now,
      },
      {
        id: intern2Id,
        slug: "applied-ai-data-systems",
        title: "Applied AI & Data Systems Track",
        track: "Data & AI",
        description:
          "Design evaluation pipelines, structured prompts, and measurable data workflows on real datasets with mentor critique.",
        duration_weeks: 8,
        required_course_slug: "applied-ai-evaluation",
        required_project_slug: "eval-harness-studio",
        require_project_approval: true,
        tasks: [
          {
            id: "task-ai-1",
            title: "Task 1: Golden Dataset Curation (30+ Edge Cases)",
            brief: "Publish a reproducible JSONL test set covering normal, missing-context, and adversarial prompt cases.",
            deadlineLabel: "Week 2",
            deliverableFormat: "GitHub dataset link",
          },
          {
            id: "task-ai-2",
            title: "Task 2: Automated Regression Diff Report",
            brief: "Run deterministic schema and calibration comparisons between baseline and tuned prompt templates.",
            deadlineLabel: "Week 6",
            deliverableFormat: "Runner script + summary report URL",
          },
        ],
        is_published: true,
        created_at: now,
      },
      {
        id: intern3Id,
        slug: "cloud-security-engineering",
        title: "Cloud & Security Engineering Track",
        track: "Infrastructure",
        description:
          "Implement authentication boundaries, webhook verification, and resilient telemetry instrumentation with architecture reviews.",
        duration_weeks: 6,
        required_course_slug: "cybersecurity-trust-boundaries",
        required_project_slug: "webhook-trust-boundary",
        require_project_approval: true,
        tasks: [
          {
            id: "task-sec-1",
            title: "Task 1: Timing-Safe Webhook Signature Harness",
            brief: "Demonstrate raw-body HMAC SHA-256 verification plus duplicate event_id replay protection under test.",
            deadlineLabel: "Week 2",
            deliverableFormat: "Repository + passing test trace URL",
          },
          {
            id: "task-sec-2",
            title: "Task 2: Zero-Downtime Rollout & Incident Runbook",
            brief: "Document health probes, backward-compatible SQL expansion steps, and rollback triggers.",
            deadlineLabel: "Week 5",
            deliverableFormat: "Architecture runbook URL",
          },
        ],
        is_published: true,
        created_at: now,
      },
    ],
    applications: [],
    emailTemplates: DEFAULT_EMAIL_TEMPLATES.map((t) => ({ ...t })),
    emailLogs: [],
    sandboxDisplayNamesByUserId: {},
  };
}

export function getMemoryStore(): MemoryStore {
  if (!globalStore.__fgPortalStore) {
    globalStore.__fgPortalStore = createSeedStore();
  }
  return globalStore.__fgPortalStore;
}

export function resetMemoryStoreForTest(): void {
  globalStore.__fgPortalStore = createSeedStore();
}

export function updateSandboxDisplayName(userId: string, fullName: string): string {
  const trimmed = fullName.trim();
  const store = getMemoryStore();
  store.sandboxDisplayNamesByUserId[userId] = trimmed;
  for (const app of store.applications) {
    if (app.user_id === userId) {
      app.applicant_name = trimmed;
    }
  }
  return trimmed;
}

export async function resolveCurrentActor(options?: {
  request?: Request;
  allowSandboxAdmin?: boolean;
}): Promise<{ user: SandboxUser | null; configured: boolean }> {
  void options?.allowSandboxAdmin;
  const fbActor = await getAuthenticatedFirebaseActor(options?.request);
  if (!fbActor) {
    return { user: null, configured: true };
  }

  const authCheck = isAuthorizedFlowgridEmail(fbActor.email);
  if (!authCheck.authorized) {
    return { user: null, configured: true };
  }

  let resolvedName = fbActor.displayName || authCheck.displayName || "";
  if (!resolvedName && isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      const userSnap = await db?.collection("users").doc(fbActor.uid).get();
      const profileName = userSnap?.data()?.displayName;
      if (typeof profileName === "string" && profileName.trim()) {
        resolvedName = profileName.trim();
      }
    } catch {
      // Non-fatal
    }
  }

  const resolvedRole =
    authCheck.role === "admin" && !fbActor.role.includes("admin")
      ? "student"
      : authCheck.role;

  return {
    user: {
      id: authCheck.internId ?? fbActor.uid,
      email: fbActor.email,
      name: resolvedName,
      role: resolvedRole,
      isSandbox: false,
      mustChangePassword: Boolean(
        fbActor.mustChangePassword || authCheck.mustChangePassword,
      ),
    },
    configured: true,
  };
}

export async function requireAdminActor(
  request?: Request,
): Promise<
  { user: SandboxUser; error: null } | { user: null; error: { message: string; status: number } }
> {
  const { user } = await resolveCurrentActor({ request });
  if (!user) {
    return { user: null, error: { message: "Sign in required.", status: 401 } };
  }
  if (user.role !== "admin" || !isPrivilegedStaffEmail(user.email)) {
    return {
      user: null,
      error: { message: "Flowgrid administrator access required.", status: 403 },
    };
  }
  return { user, error: null };
}

export async function listInternships(): Promise<InternshipRecord[]> {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const snap = await db.collection("internships").get();
        if (!snap.empty) {
          const rows = snap.docs
            .map((d) => d.data() as InternshipRecord)
            .filter((i) => i.is_published)
            .sort((a, b) => a.created_at.localeCompare(b.created_at));
          if (rows.length > 0) return rows;
        }
      }
    } catch {
      // Fallback to seed list
    }
  }
  return getMemoryStore().internships.filter((i) => i.is_published);
}

export async function listStudentApplications(
  userId: string,
): Promise<InternshipApplicationRecord[]> {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const snap = await db
          .collection("settings")
          .where("type", "==", "internship_application")
          .where("user_id", "==", userId)
          .get();
        if (!snap.empty) {
          return snap.docs
            .map((d) => d.data() as InternshipApplicationRecord)
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
        }
      }
    } catch {
      // Fallback
    }
  }
  return getMemoryStore().applications.filter((a) => a.user_id === userId);
}

export async function applyForInternship(params: {
  userId: string;
  internshipId: string;
  applicantName: string;
  applicantEmail: string;
  motivation: string;
  portfolioUrl?: string;
}): Promise<{ application?: InternshipApplicationRecord; error?: string }> {
  const internships = await listInternships();
  const internship = internships.find((i) => i.id === params.internshipId);
  if (!internship) return { error: "Internship track not found." };

  const store = getMemoryStore();
  const existingApps = await listStudentApplications(params.userId);
  const existing = existingApps.find((a) => a.internship_id === params.internshipId);
  const now = new Date().toISOString();

  let app: InternshipApplicationRecord;
  if (existing) {
    app = {
      ...existing,
      motivation: params.motivation,
      portfolio_url: params.portfolioUrl || null,
      updated_at: now,
    };
    const idx = store.applications.findIndex((a) => a.id === app.id);
    if (idx >= 0) store.applications[idx] = app;
    else store.applications.unshift(app);
  } else {
    app = {
      id: randomUUID(),
      user_id: params.userId,
      internship_id: params.internshipId,
      applicant_name: params.applicantName,
      applicant_email: params.applicantEmail,
      motivation: params.motivation,
      portfolio_url: params.portfolioUrl || null,
      status: "in_progress",
      submission_url: null,
      submission_summary: null,
      assessment_passed: false,
      mentor_approved: false,
      mentor_approved_by: null,
      mentor_notes: null,
      completed_at: null,
      created_at: now,
      updated_at: now,
    };
    store.applications.unshift(app);
  }

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`int_app_${app.id}`)
          .set({ type: "internship_application", ...cleanForFirestore(app) }, { merge: true });
      }
    } catch {
      return { error: "Could not save internship track enrolment." };
    }
  }

  return { application: app };
}

export async function submitInternshipWork(params: {
  userId: string;
  applicationId: string;
  submissionUrl: string;
  submissionSummary: string;
}): Promise<{ application?: InternshipApplicationRecord; error?: string }> {
  const apps = await listStudentApplications(params.userId);
  const app = apps.find((a) => a.id === params.applicationId && a.user_id === params.userId);
  if (!app) return { error: "Internship application not found." };
  app.submission_url = params.submissionUrl;
  app.submission_summary = params.submissionSummary;
  app.updated_at = new Date().toISOString();

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`int_app_${app.id}`)
          .set({ type: "internship_application", ...cleanForFirestore(app) }, { merge: true });
      }
    } catch {
      return { error: "Could not record submission." };
    }
  }
  return { application: app };
}

export async function sendAndLogLifecycleEmail(params: {
  recipientEmail: string;
  templateKey: EmailTemplateKey;
  variables: Record<string, string>;
  isSimulatedTransaction?: boolean;
  forceFailure?: boolean;
}): Promise<EmailDeliveryRecord> {
  const templates = await listEmailTemplates();
  const templateOverride = templates.find((t) => t.template_key === params.templateKey);
  const { record } = await dispatchLifecycleEmail({
    recipientEmail: params.recipientEmail,
    templateKey: params.templateKey,
    variables: params.variables,
    templateOverride,
    isSimulatedTransaction: params.isSimulatedTransaction,
    forceFailure: params.forceFailure,
  });

  getMemoryStore().emailLogs.unshift(record);
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("activity_logs")
          .doc(`email_${safeFirestoreDocId(record.id)}`)
          .set({
            type: "email_log",
            ...cleanForFirestore(record),
            createdAt: FieldValue.serverTimestamp(),
          });
      }
    } catch {
      // Non-fatal
    }
  }

  return record;
}

export async function approveInternshipApplication(params: {
  applicationId: string;
  adminId: string;
  mentorNotes?: string;
  finalScoreLabel?: string;
}): Promise<{
  application?: InternshipApplicationRecord;
  error?: string;
}> {
  const now = new Date().toISOString();
  const allApps = await listAllApplicationsForAdmin();
  const app = allApps.find((a) => a.id === params.applicationId);
  if (!app) return { error: "Internship application not found." };

  const internships = await listInternships();
  const internship = internships.find((i) => i.id === app.internship_id);
  const tasks = internship?.tasks ?? [];
  const taskStatus = checkAllInternshipTasksApproved({
    tasks,
    submissions: app.task_submissions ?? [],
  });
  if (tasks.length > 0 && !taskStatus.readyForFinalApproval) {
    return {
      error: `All internship tasks must be approved before final completion approval. Pending tasks: ${taskStatus.pendingTaskTitles.join(", ")}.`,
    };
  }

  app.status = "completed";
  app.assessment_passed = true;
  app.mentor_approved = true;
  app.mentor_approved_by = params.adminId;
  app.mentor_notes = params.mentorNotes ?? "Approved by Flowgrid mentor/admin.";
  app.final_evaluation_notes =
    params.mentorNotes ?? "All assigned internship tasks and final evaluation approved.";
  app.final_score_label = params.finalScoreLabel ?? "Pass (Mentor Approved)";
  app.completed_at = now;
  app.updated_at = now;

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`int_app_${app.id}`)
          .set({ type: "internship_application", ...cleanForFirestore(app) }, { merge: true });
      }
    } catch {
      return { error: "Could not approve internship application." };
    }
  }

  const title = internship?.title ?? "Flowgrid Track";
  await sendAndLogLifecycleEmail({
    recipientEmail: app.applicant_email,
    templateKey: "internship_approved",
    variables: { studentName: app.applicant_name, achievementTitle: title },
  });
  return { application: app };
}

export async function submitInternshipTaskWork(params: {
  userId: string;
  applicationId: string;
  taskId: string;
  submissionUrl: string;
  summary: string;
}): Promise<{ application?: InternshipApplicationRecord; error?: string }> {
  const now = new Date().toISOString();
  const apps = await listStudentApplications(params.userId);
  const app = apps.find((a) => a.id === params.applicationId && a.user_id === params.userId);
  if (!app) return { error: "Internship application not found." };

  const existingTasks = [...(app.task_submissions ?? [])];
  const nextItem: InternshipTaskSubmission = {
    taskId: params.taskId,
    submissionUrl: params.submissionUrl.trim(),
    summary: params.summary.trim(),
    status: "submitted",
    mentorFeedback: null,
    scoreLabel: null,
    submittedAt: now,
    evaluatedAt: null,
  };

  const idx = existingTasks.findIndex((t) => t.taskId === params.taskId);
  if (idx >= 0) {
    existingTasks[idx] = nextItem;
  } else {
    existingTasks.push(nextItem);
  }

  app.task_submissions = existingTasks;
  app.submission_url = app.submission_url ?? params.submissionUrl.trim();
  app.submission_summary = app.submission_summary ?? params.summary.trim();
  app.updated_at = now;

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`int_app_${app.id}`)
          .set({ type: "internship_application", ...cleanForFirestore(app) }, { merge: true });
      }
    } catch {
      return { error: "Could not submit internship task." };
    }
  }

  return { application: app };
}

export async function evaluateInternshipTaskSubmission(params: {
  applicationId: string;
  taskId: string;
  decision: "approved" | "revision_required";
  mentorFeedback: string;
  scoreLabel?: string;
}): Promise<{ application?: InternshipApplicationRecord; error?: string }> {
  const now = new Date().toISOString();
  const allApps = await listAllApplicationsForAdmin();
  const app = allApps.find((a) => a.id === params.applicationId);

  if (!app) return { error: "Internship application not found." };

  const taskSubmissions = [...(app.task_submissions ?? [])];
  const target = taskSubmissions.find((t) => t.taskId === params.taskId);
  if (!target) {
    return { error: "Intern has not submitted this task yet." };
  }

  target.status = params.decision;
  target.mentorFeedback = params.mentorFeedback.trim();
  target.scoreLabel =
    params.scoreLabel?.trim() || (params.decision === "approved" ? "Approved" : "Revision Required");
  target.evaluatedAt = now;

  app.task_submissions = taskSubmissions;
  app.updated_at = now;

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`int_app_${app.id}`)
          .set({ type: "internship_application", ...cleanForFirestore(app) }, { merge: true });
      }
    } catch {
      return { error: "Could not save task evaluation." };
    }
  }

  return { application: app };
}

export async function createAdminInternship(params: {
  title: string;
  track: string;
  description: string;
  durationWeeks: number;
  requiredCourseSlug?: string | null;
  requiredProjectSlug?: string | null;
  requireProjectApproval: boolean;
  tasks: Array<{ title: string; brief: string; deadlineLabel: string; deliverableFormat: string }>;
}): Promise<{ internship?: InternshipRecord; error?: string }> {
  const slug = params.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const now = new Date().toISOString();
  const tasks: InternshipTaskDefinition[] = params.tasks.map((t, i) => ({
    id: `task-${slug.slice(0, 12)}-${i + 1}-${Date.now().toString(36)}`,
    title: t.title.trim(),
    brief: t.brief.trim(),
    deadlineLabel: t.deadlineLabel.trim(),
    deliverableFormat: t.deliverableFormat.trim(),
  }));

  const created: InternshipRecord = {
    id: randomUUID(),
    slug: `${slug}-${Date.now().toString(36)}`,
    title: params.title.trim(),
    track: params.track.trim(),
    description: params.description.trim(),
    duration_weeks: Math.max(1, params.durationWeeks),
    required_course_slug: params.requiredCourseSlug || null,
    required_project_slug: params.requiredProjectSlug || null,
    require_project_approval: params.requireProjectApproval,
    tasks,
    is_published: true,
    created_at: now,
  };

  getMemoryStore().internships.unshift(created);
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db.collection("internships").doc(created.id).set({
          ...cleanForFirestore(created),
          durationWeeks: created.duration_weeks,
          isPublished: true,
        });
      }
    } catch {
      // Non-fatal
    }
  }
  return { internship: created };
}

export async function addInternshipTask(params: {
  internshipId: string;
  title: string;
  brief: string;
  deadlineLabel: string;
  deliverableFormat: string;
  requireProjectApproval?: boolean;
}): Promise<{ internship?: InternshipRecord; error?: string }> {
  const internships = await listInternships();
  const internship = internships.find((i) => i.id === params.internshipId);
  if (!internship) return { error: "Track not found." };

  const newTask: InternshipTaskDefinition = {
    id: `task-${Date.now().toString(36)}`,
    title: params.title.trim(),
    brief: params.brief.trim(),
    deadlineLabel: params.deadlineLabel.trim(),
    deliverableFormat: params.deliverableFormat.trim(),
  };

  internship.tasks = [...(internship.tasks ?? []), newTask];
  if (typeof params.requireProjectApproval === "boolean") {
    internship.require_project_approval = params.requireProjectApproval;
  }

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db.collection("internships").doc(internship.id).set(
          cleanForFirestore({
            tasks: internship.tasks,
            require_project_approval: internship.require_project_approval,
          }),
          { merge: true },
        );
      }
    } catch {
      // Non-fatal
    }
  }

  return { internship };
}

export async function listEmailTemplates(): Promise<EmailTemplateDefinition[]> {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const snap = await db
          .collection("settings")
          .where("type", "==", "email_template")
          .get();
        if (!snap.empty) {
          return snap.docs.map((d) => d.data() as EmailTemplateDefinition);
        }
      }
    } catch {
      // Fallback
    }
  }
  return getMemoryStore().emailTemplates;
}

export async function updateEmailTemplate(params: {
  templateKey: EmailTemplateKey;
  subjectTemplate: string;
  bodyTemplate: string;
}): Promise<EmailTemplateDefinition> {
  const now = new Date().toISOString();
  const store = getMemoryStore();
  let target = store.emailTemplates.find((t) => t.template_key === params.templateKey);
  if (target) {
    target.subject_template = params.subjectTemplate;
    target.body_template = params.bodyTemplate;
    target.updated_at = now;
  } else {
    target = {
      template_key: params.templateKey,
      subject_template: params.subjectTemplate,
      body_template: params.bodyTemplate,
      description: "",
      updated_at: now,
    };
    store.emailTemplates.push(target);
  }

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`email_tpl_${params.templateKey}`)
          .set({ type: "email_template", ...cleanForFirestore(target) }, { merge: true });
      }
    } catch {
      // Non-fatal
    }
  }

  return target;
}

export async function listEmailLogs(): Promise<EmailDeliveryRecord[]> {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const snap = await db
          .collection("activity_logs")
          .where("type", "==", "email_log")
          .limit(100)
          .get();
        if (!snap.empty) {
          return snap.docs
            .map((d) => d.data() as EmailDeliveryRecord)
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
        }
      }
    } catch {
      // Fallback
    }
  }
  return [...getMemoryStore().emailLogs];
}

export async function listAllApplicationsForAdmin(): Promise<InternshipApplicationRecord[]> {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const snap = await db
          .collection("settings")
          .where("type", "==", "internship_application")
          .get();
        if (!snap.empty) {
          return snap.docs
            .map((d) => d.data() as InternshipApplicationRecord)
            .sort((a, b) => b.created_at.localeCompare(a.created_at));
        }
      }
    } catch {
      // Fallback
    }
  }
  return [...getMemoryStore().applications];
}

export type AdminDirectoryUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  cohort: string;
  status?: "active" | "inactive";
  enrolledCount?: number;
  averageProgressPercent?: number;
  joinedAt?: string | null;
};

export async function listAdminDirectoryUsers(): Promise<AdminDirectoryUser[]> {
  const interns = await listInternAccounts();
  const results: AdminDirectoryUser[] = [
    {
      id: "admin-primary",
      name: "Flowgrid Administrator",
      email: PRIMARY_ADMIN_EMAIL,
      role: "admin",
      cohort: "Platform Administration",
      status: "active",
      enrolledCount: 0,
      averageProgressPercent: 100,
      joinedAt: null,
    },
  ];

  for (const intern of interns) {
    const courses = await listCoursesCatalog(intern.id, true);
    const assigned = courses.filter(
      (c) => intern.assignedCourseIds.includes(c.id) || c.enrolled,
    );
    const avg =
      assigned.length > 0
        ? Math.round(
            assigned.reduce((acc, c) => acc + c.progressPercent, 0) / assigned.length,
          )
        : 0;
    results.push({
      id: intern.id,
      name: intern.name,
      email: intern.email,
      role: "intern",
      cohort: intern.cohort,
      status: intern.status,
      enrolledCount: assigned.length,
      averageProgressPercent: avg,
      joinedAt: intern.createdAt,
    });
  }

  return results;
}
