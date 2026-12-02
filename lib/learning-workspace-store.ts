import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import {
  enrichedPathways,
  learningNodes,
  learningProjects,
  findNodeById,
  findProjectBySlug,
} from "./learning-graph";
import { getAdminFirestore, isFirestoreConfigured } from "./firebase/server";
import type {
  CohortRecord,
  LearningEvidenceRecord,
  MentorMessageRecord,
  NodeProgressState,
  ProjectSubmissionRecord,
  ProjectSubmissionStatus,
  SupportingFileMeta,
} from "./learning-workspace-types";
export {
  formatProjectStatusLabel,
  type CohortRecord,
  type LearningEvidenceRecord,
  type MentorMessageRecord,
  type NodeProgressState,
  type ProjectSubmissionRecord,
  type ProjectSubmissionStatus,
  type SupportingFileMeta,
} from "./learning-workspace-types";

type WorkspaceStore = {
  nodeStatesByUser: Record<string, Record<string, NodeProgressState>>;
  savedItemsByUser: Record<string, string[]>;
  submissions: ProjectSubmissionRecord[];
  messages: MentorMessageRecord[];
  evidence: LearningEvidenceRecord[];
  cohorts: CohortRecord[];
};

const globalWorkspace = globalThis as unknown as {
  __fgWorkspaceStore?: WorkspaceStore;
};

function createSeedWorkspace(): WorkspaceStore {
  return {
    nodeStatesByUser: {},
    savedItemsByUser: {},
    submissions: [],
    messages: [],
    evidence: [],
    cohorts: [
      {
        id: "cohort-fg-creative-web",
        name: "Flowgrid Creative Studio Cohort",
        pathwaySlug: "creative-web-development",
        mentorName: "Gokul Raj",
        mentorEmail: "gokulrajmisox@gmail.com",
        learnerCount: 0,
        status: "active",
      },
    ],
  };
}

export function getWorkspaceStore(): WorkspaceStore {
  if (!globalWorkspace.__fgWorkspaceStore) {
    globalWorkspace.__fgWorkspaceStore = createSeedWorkspace();
  }
  return globalWorkspace.__fgWorkspaceStore;
}

export function resetWorkspaceStoreForTest() {
  globalWorkspace.__fgWorkspaceStore = createSeedWorkspace();
}

export function getProjectStatusForUser(
  userId: string,
  projectSlug: string,
): "not_started" | ProjectSubmissionStatus {
  const store = getWorkspaceStore();
  const sub = store.submissions.find(
    (s) => s.userId === userId && s.projectSlug === projectSlug,
  );
  return sub?.status ?? "not_started";
}

export function getLearnerSnapshot(userId: string) {
  const store = getWorkspaceStore();
  const nodeStates = store.nodeStatesByUser[userId] ?? {};
  const savedItems = store.savedItemsByUser[userId] ?? [];
  const submissions = store.submissions.filter((s) => s.userId === userId);
  const messages = store.messages.filter((m) => m.userId === userId);
  const evidence = store.evidence.filter((e) => e.userId === userId);

  const completedNodeCount = Object.values(nodeStates).filter((v) => v === "completed").length;
  const activeNodeCount = Object.values(nodeStates).filter((v) => v === "active").length;
  const approvedProjectsCount = submissions.filter((s) => s.status === "approved").length;

  return {
    nodeStates,
    savedItems,
    submissions,
    messages,
    evidence,
    summary: {
      completedNodeCount,
      activeNodeCount,
      totalNodes: learningNodes.length,
      approvedProjectsCount,
      totalProjects: learningProjects.length,
      evidenceCount: evidence.length,
    },
  };
}

export function setLearnerNodeState(params: {
  userId: string;
  nodeId: string;
  state: NodeProgressState;
}) {
  const store = getWorkspaceStore();
  if (!store.nodeStatesByUser[params.userId]) {
    store.nodeStatesByUser[params.userId] = {};
  }
  store.nodeStatesByUser[params.userId][params.nodeId] = params.state;

  const node = findNodeById(params.nodeId);
  if (node && params.state === "completed") {
    const pathway = enrichedPathways.find((p) => p.slug === node.pathwaySlug);
    const alreadyLogged = store.evidence.some(
      (e) => e.userId === params.userId && e.title.includes(node.title),
    );
    if (!alreadyLogged) {
      store.evidence.unshift({
        id: randomUUID(),
        userId: params.userId,
        title: `Completed ${node.kind}: ${node.title}`,
        kind: "concept",
        pathwayTitle: pathway?.title ?? "Creative Web Development",
        relatedSlug: `/courses/${node.pathwaySlug}`,
        recordedAt: new Date().toISOString(),
      });
    }
  }

  return getLearnerSnapshot(params.userId);
}

export function toggleLearnerSavedItem(params: { userId: string; itemKey: string }) {
  const store = getWorkspaceStore();
  const list = store.savedItemsByUser[params.userId] ?? [];
  const exists = list.includes(params.itemKey);
  store.savedItemsByUser[params.userId] = exists
    ? list.filter((x) => x !== params.itemKey)
    : [params.itemKey, ...list];
  return store.savedItemsByUser[params.userId];
}

export function startLearnerProjectWork(params: {
  userId: string;
  learnerName: string;
  learnerEmail: string;
  projectSlug: string;
}) {
  const project = findProjectBySlug(params.projectSlug);
  if (!project) return { error: "Project not found." };

  const store = getWorkspaceStore();
  const existing = store.submissions.find(
    (s) => s.userId === params.userId && s.projectSlug === project.slug,
  );
  if (existing) {
    return { submission: existing };
  }

  const now = new Date().toISOString();
  const submission: ProjectSubmissionRecord = {
    id: `sub-${randomUUID().slice(0, 8)}`,
    userId: params.userId,
    learnerName: params.learnerName,
    learnerEmail: params.learnerEmail,
    projectSlug: project.slug,
    projectTitle: project.title,
    customProjectTitle: "",
    pathwaySlug: project.pathwaySlug,
    cohortName: project.cohortName,
    githubUrl: "",
    deploymentUrl: null,
    presentationVideoUrl: null,
    technologiesUsed: [],
    supportingEvidence: null,
    supportingFiles: [],
    artifactUrl: "",
    summary: "Project initiated — building responsive layout, motion system, and 3D experience.",
    reflection: "",
    status: "in_progress",
    mentorName: project.mentorName,
    mentorFeedback: null,
    reviewedAt: null,
    submittedAt: now,
  };
  store.submissions.unshift(submission);

  const matchingNode = learningNodes.find(
    (n) => n.kind === "project" && n.projectSlug === project.slug,
  );
  if (matchingNode) {
    if (!store.nodeStatesByUser[params.userId]) store.nodeStatesByUser[params.userId] = {};
    if (store.nodeStatesByUser[params.userId][matchingNode.id] !== "completed") {
      store.nodeStatesByUser[params.userId][matchingNode.id] = "active";
    }
  }

  return { submission };
}

export function submitLearnerProjectWork(params: {
  userId: string;
  learnerName: string;
  learnerEmail: string;
  projectSlug: string;
  customProjectTitle?: string;
  githubUrl?: string;
  deploymentUrl?: string | null;
  presentationVideoUrl?: string | null;
  technologiesUsed?: string[];
  supportingEvidence?: string | null;
  supportingFiles?: SupportingFileMeta[];
  artifactUrl?: string;
  summary: string;
  reflection: string;
}) {
  const project = findProjectBySlug(params.projectSlug);
  if (!project) return { error: "Project not found." };

  const resolvedGithub = (params.githubUrl || params.artifactUrl || "").trim();
  if (!resolvedGithub) return { error: "GitHub repository URL is required." };

  const cleanedTitle = params.customProjectTitle?.trim();
  const cleanedTech = (params.technologiesUsed ?? [])
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);

  const store = getWorkspaceStore();
  const now = new Date().toISOString();

  const existingEditable = store.submissions.find(
    (s) =>
      s.userId === params.userId &&
      s.projectSlug === project.slug &&
      s.status !== "approved",
  );

  let submission: ProjectSubmissionRecord;
  if (existingEditable) {
    existingEditable.projectTitle = cleanedTitle || project.title;
    existingEditable.customProjectTitle = cleanedTitle || existingEditable.customProjectTitle || "";
    existingEditable.githubUrl = resolvedGithub;
    existingEditable.deploymentUrl = params.deploymentUrl?.trim() || null;
    existingEditable.presentationVideoUrl = params.presentationVideoUrl?.trim() || null;
    existingEditable.technologiesUsed = cleanedTech;
    existingEditable.supportingEvidence = params.supportingEvidence?.trim() || null;
    existingEditable.supportingFiles =
      params.supportingFiles ?? existingEditable.supportingFiles ?? [];
    existingEditable.artifactUrl = resolvedGithub;
    existingEditable.summary = params.summary.trim();
    existingEditable.reflection = params.reflection.trim();
    existingEditable.status = "submitted";
    existingEditable.submittedAt = now;
    submission = existingEditable;
  } else {
    submission = {
      id: `sub-${randomUUID().slice(0, 8)}`,
      userId: params.userId,
      learnerName: params.learnerName,
      learnerEmail: params.learnerEmail,
      projectSlug: project.slug,
      projectTitle: cleanedTitle || project.title,
      customProjectTitle: cleanedTitle || "",
      pathwaySlug: project.pathwaySlug,
      cohortName: project.cohortName,
      githubUrl: resolvedGithub,
      deploymentUrl: params.deploymentUrl?.trim() || null,
      presentationVideoUrl: params.presentationVideoUrl?.trim() || null,
      technologiesUsed: cleanedTech,
      supportingEvidence: params.supportingEvidence?.trim() || null,
      supportingFiles: params.supportingFiles ?? [],
      artifactUrl: resolvedGithub,
      summary: params.summary.trim(),
      reflection: params.reflection.trim(),
      status: "submitted",
      mentorName: project.mentorName,
      mentorFeedback: null,
      reviewedAt: null,
      submittedAt: now,
    };
    store.submissions.unshift(submission);
  }

  const pathway = enrichedPathways.find((p) => p.slug === project.pathwaySlug);
  store.evidence.unshift({
    id: randomUUID(),
    userId: params.userId,
    title: `Submitted final project: ${submission.projectTitle}`,
    kind: "project_submission",
    pathwayTitle: pathway?.title ?? "Creative Web Development",
    relatedSlug: `/courses/${project.pathwaySlug}`,
    recordedAt: now,
  });

  const matchingNode = learningNodes.find(
    (n) => n.kind === "project" && n.projectSlug === project.slug,
  );
  if (matchingNode) {
    if (!store.nodeStatesByUser[params.userId]) store.nodeStatesByUser[params.userId] = {};
    if (store.nodeStatesByUser[params.userId][matchingNode.id] !== "completed") {
      store.nodeStatesByUser[params.userId][matchingNode.id] = "active";
    }
  }

  return { submission };
}

export function postMentorMessage(params: {
  userId: string;
  learnerName: string;
  projectSlug: string | null;
  nodeId: string | null;
  topic: string;
  authorRole: "student" | "mentor";
  authorName: string;
  body: string;
}) {
  const store = getWorkspaceStore();
  const msg: MentorMessageRecord = {
    id: `msg-${randomUUID().slice(0, 8)}`,
    userId: params.userId,
    learnerName: params.learnerName,
    projectSlug: params.projectSlug,
    nodeId: params.nodeId,
    topic: params.topic,
    authorRole: params.authorRole,
    authorName: params.authorName,
    body: params.body,
    resolved: params.authorRole === "mentor",
    createdAt: new Date().toISOString(),
  };

  if (params.authorRole === "mentor") {
    store.messages.forEach((m) => {
      if (m.userId === params.userId && m.projectSlug === params.projectSlug) {
        m.resolved = true;
      }
    });
  }

  store.messages.unshift(msg);
  return msg;
}

export function reviewLearnerSubmission(params: {
  submissionId: string;
  decision: "under_review" | "approved" | "revision_required" | "needs_revision";
  mentorFeedback: string;
  mentorName: string;
}) {
  const store = getWorkspaceStore();
  const sub = store.submissions.find((s) => s.id === params.submissionId);
  if (!sub) return { error: "Submission not found." };

  const normalizedDecision: ProjectSubmissionStatus =
    params.decision === "needs_revision" ? "revision_required" : params.decision;

  const now = new Date().toISOString();
  sub.status = normalizedDecision;
  sub.mentorFeedback = params.mentorFeedback;
  sub.mentorName = params.mentorName;
  sub.reviewedAt = now;

  if (normalizedDecision === "approved") {
    const pathway = enrichedPathways.find((p) => p.slug === sub.pathwaySlug);
    store.evidence.unshift({
      id: randomUUID(),
      userId: sub.userId,
      title: `Approved final project: ${sub.projectTitle}`,
      kind: "mentor_approval",
      pathwayTitle: pathway?.title ?? "Creative Web Development",
      relatedSlug: `/courses/${sub.pathwaySlug}`,
      recordedAt: now,
    });

    const matchingNode = learningNodes.find(
      (n) => n.kind === "project" && n.projectSlug === sub.projectSlug,
    );
    if (matchingNode) {
      if (!store.nodeStatesByUser[sub.userId]) store.nodeStatesByUser[sub.userId] = {};
      store.nodeStatesByUser[sub.userId][matchingNode.id] = "completed";
    }
  }

  return { submission: sub };
}

export function getMentorConsoleData() {
  const store = getWorkspaceStore();
  const learnersMap = new Map<
    string,
    {
      userId: string;
      name: string;
      email: string;
      cohort: string;
      completedNodes: number;
      submissionsCount: number;
      approvedCount: number;
      openQuestions: number;
    }
  >();

  for (const sub of store.submissions) {
    const cur = learnersMap.get(sub.userId) ?? {
      userId: sub.userId,
      name: sub.learnerName,
      email: sub.learnerEmail,
      cohort: sub.cohortName,
      completedNodes: Object.values(store.nodeStatesByUser[sub.userId] ?? {}).filter(
        (s) => s === "completed",
      ).length,
      submissionsCount: 0,
      approvedCount: 0,
      openQuestions: 0,
    };
    cur.submissionsCount += 1;
    if (sub.status === "approved") cur.approvedCount += 1;
    learnersMap.set(sub.userId, cur);
  }

  for (const msg of store.messages) {
    if (msg.authorRole === "student" && !msg.resolved) {
      const cur = learnersMap.get(msg.userId);
      if (cur) cur.openQuestions += 1;
    }
  }

  return {
    cohorts: store.cohorts,
    learners: Array.from(learnersMap.values()),
    submissions: store.submissions,
    messages: store.messages,
  };
}

export function addAdminCohort(params: {
  name: string;
  pathwaySlug: string;
  mentorName: string;
  mentorEmail: string;
}) {
  const store = getWorkspaceStore();
  const cohort: CohortRecord = {
    id: `cohort-${randomUUID().slice(0, 6)}`,
    name: params.name,
    pathwaySlug: params.pathwaySlug,
    mentorName: params.mentorName,
    mentorEmail: params.mentorEmail,
    learnerCount: 0,
    status: "active",
  };
  store.cohorts.unshift(cohort);

  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        void db.collection("settings").doc(`cohort_${cohort.id}`).set({
          type: "cohort",
          ...cohort,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    } catch {
      // Non-fatal
    }
  }

  return cohort;
}

export async function syncWorkspaceSubmissionToFirestore(
  submission: ProjectSubmissionRecord,
): Promise<void> {
  if (!isFirestoreConfigured()) return;
  try {
    const db = getAdminFirestore();
    if (!db) return;
    await db
      .collection("submissions")
      .doc(submission.id)
      .set(
        {
          id: submission.id,
          userId: submission.userId,
          learnerName: submission.learnerName,
          learnerEmail: submission.learnerEmail,
          projectSlug: submission.projectSlug,
          projectTitle: submission.projectTitle,
          customProjectTitle: submission.customProjectTitle ?? "",
          pathwaySlug: submission.pathwaySlug,
          cohortName: submission.cohortName,
          githubUrl: submission.githubUrl || "",
          deploymentUrl: submission.deploymentUrl ?? null,
          presentationVideoUrl: submission.presentationVideoUrl ?? null,
          technologiesUsed: submission.technologiesUsed ?? [],
          supportingEvidence: submission.supportingEvidence ?? null,
          supportingFiles: submission.supportingFiles ?? [],
          summary: submission.summary,
          reflection: submission.reflection ?? "",
          status: submission.status,
          mentorName: submission.mentorName,
          mentorFeedback: submission.mentorFeedback ?? null,
          submittedAtIso: submission.submittedAt,
          reviewedAtIso: submission.reviewedAt ?? null,
          submittedAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
  } catch {
    // Non-fatal fallback
  }
}

export async function syncMentorMessageToFirestore(
  msg: MentorMessageRecord,
): Promise<void> {
  if (!isFirestoreConfigured()) return;
  try {
    const db = getAdminFirestore();
    if (!db) return;
    await db
      .collection("settings")
      .doc(`mentor_msg_${msg.id}`)
      .set(
        {
          type: "mentor_message",
          ...msg,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
  } catch {
    // Non-fatal fallback
  }
}

function mergeSubmissionsIntoStore(rows: ProjectSubmissionRecord[]) {
  const store = getWorkspaceStore();
  for (const row of rows) {
    const idx = store.submissions.findIndex((s) => s.id === row.id);
    if (idx >= 0) {
      store.submissions[idx] = row;
    } else {
      store.submissions.unshift(row);
    }
  }
}

function mapFirestoreSubmission(r: Record<string, unknown>): ProjectSubmissionRecord {
  const projectSlug = String(r.projectSlug ?? "");
  const project = findProjectBySlug(projectSlug);
  const githubUrl = String(r.githubUrl ?? "");
  const customTitle =
    typeof r.customProjectTitle === "string" ? r.customProjectTitle : "";
  return {
    id: String(r.id),
    userId: String(r.userId),
    learnerName: String(r.learnerName ?? "Intern"),
    learnerEmail: String(r.learnerEmail ?? ""),
    projectSlug,
    projectTitle:
      (typeof r.projectTitle === "string" && r.projectTitle.trim()) ||
      customTitle ||
      project?.title ||
      "Build an Award-Worthy Interactive Website",
    customProjectTitle: customTitle,
    pathwaySlug: String(r.pathwaySlug ?? project?.pathwaySlug ?? "creative-web-development"),
    cohortName: String(r.cohortName ?? project?.cohortName ?? "Flowgrid Creative Studio Cohort"),
    githubUrl,
    deploymentUrl: (r.deploymentUrl as string | null) ?? null,
    presentationVideoUrl: (r.presentationVideoUrl as string | null) ?? null,
    technologiesUsed: Array.isArray(r.technologiesUsed)
      ? (r.technologiesUsed as string[])
      : [],
    supportingEvidence: (r.supportingEvidence as string | null) ?? null,
    supportingFiles: Array.isArray(r.supportingFiles)
      ? (r.supportingFiles as SupportingFileMeta[])
      : [],
    artifactUrl: githubUrl,
    summary: String(r.summary ?? ""),
    reflection: String(r.reflection ?? ""),
    status: (r.status as ProjectSubmissionStatus) ?? "submitted",
    mentorName: String(r.mentorName ?? project?.mentorName ?? "Gokul Raj"),
    mentorFeedback: (r.mentorFeedback as string | null) ?? null,
    reviewedAt:
      typeof r.reviewedAtIso === "string"
        ? r.reviewedAtIso
        : typeof r.reviewedAt === "string"
          ? r.reviewedAt
          : null,
    submittedAt:
      typeof r.submittedAtIso === "string"
        ? r.submittedAtIso
        : typeof r.submittedAt === "string"
          ? r.submittedAt
          : new Date().toISOString(),
  };
}

export async function getLearnerSnapshotAsync(userId: string) {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const [subSnap, msgSnap] = await Promise.all([
          db.collection("submissions").where("userId", "==", userId).get(),
          db
            .collection("settings")
            .where("type", "==", "mentor_message")
            .where("userId", "==", userId)
            .get(),
        ]);

        if (!subSnap.empty) {
          const mapped = subSnap.docs.map((d) =>
            mapFirestoreSubmission(d.data() as Record<string, unknown>),
          );
          mergeSubmissionsIntoStore(mapped);
        }

        if (!msgSnap.empty) {
          const store = getWorkspaceStore();
          for (const d of msgSnap.docs) {
            const m = d.data() as Record<string, unknown>;
            const msgId = String(m.id ?? d.id);
            if (!store.messages.some((existing) => existing.id === msgId)) {
              store.messages.push({
                id: msgId,
                userId: String(m.userId),
                learnerName: String(m.learnerName ?? "Intern"),
                projectSlug: (m.projectSlug as string | null) ?? null,
                nodeId: (m.nodeId as string | null) ?? null,
                topic: String(m.topic ?? "Studio Question"),
                authorRole: m.authorRole === "mentor" ? "mentor" : "student",
                authorName: String(m.authorName ?? "Gokul Raj"),
                body: String(m.body ?? ""),
                resolved: Boolean(m.resolved),
                createdAt: String(m.createdAt ?? new Date().toISOString()),
              });
            }
          }
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }

  return getLearnerSnapshot(userId);
}

export async function getMentorConsoleDataAsync() {
  if (isFirestoreConfigured()) {
    try {
      const db = getAdminFirestore();
      if (db) {
        const [subSnap, settingSnap] = await Promise.all([
          db.collection("submissions").limit(200).get(),
          db.collection("settings").limit(250).get(),
        ]);

        if (!subSnap.empty) {
          const mapped = subSnap.docs.map((d) =>
            mapFirestoreSubmission(d.data() as Record<string, unknown>),
          );
          mergeSubmissionsIntoStore(mapped);
        }

        const store = getWorkspaceStore();
        for (const d of settingSnap.docs) {
          const row = d.data() as Record<string, unknown>;
          if (row.type === "cohort") {
            const cid = String(row.id ?? d.id);
            if (!store.cohorts.some((x) => x.id === cid)) {
              store.cohorts.unshift({
                id: cid,
                name: String(row.name ?? "Flowgrid Cohort"),
                pathwaySlug: String(row.pathwaySlug ?? "creative-web-development"),
                mentorName: String(row.mentorName ?? "Gokul Raj"),
                mentorEmail: String(row.mentorEmail ?? "gokulrajmisox@gmail.com"),
                learnerCount: Number(row.learnerCount ?? 0),
                status: (row.status as CohortRecord["status"]) ?? "active",
              });
            }
          } else if (row.type === "mentor_message") {
            const mid = String(row.id ?? d.id);
            if (!store.messages.some((x) => x.id === mid)) {
              store.messages.push({
                id: mid,
                userId: String(row.userId ?? ""),
                learnerName: String(row.learnerName ?? "Intern"),
                projectSlug: (row.projectSlug as string | null) ?? null,
                nodeId: (row.nodeId as string | null) ?? null,
                topic: String(row.topic ?? "Support"),
                authorRole: row.authorRole === "mentor" ? "mentor" : "student",
                authorName: String(row.authorName ?? "User"),
                body: String(row.body ?? ""),
                resolved: Boolean(row.resolved),
                createdAt: String(row.createdAt ?? new Date().toISOString()),
              });
            }
          }
        }
      }
    } catch {
      // Non-fatal fallback
    }
  }

  return getMentorConsoleData();
}
