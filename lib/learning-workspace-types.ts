export type NodeProgressState = "not_started" | "active" | "completed";

export type ProjectSubmissionStatus =
  | "in_progress"
  | "submitted"
  | "under_review"
  | "approved"
  | "revision_required";

export function formatProjectStatusLabel(
  status: "not_started" | ProjectSubmissionStatus | string,
): string {
  switch (status) {
    case "not_started":
      return "Not Started";
    case "in_progress":
      return "In Progress";
    case "submitted":
      return "Submitted";
    case "under_review":
      return "Under Review";
    case "approved":
      return "Approved";
    case "revision_required":
    case "needs_revision":
      return "Improvements Requested";
    default:
      return String(status).replaceAll("_", " ");
  }
}

export type SupportingFileMeta = {
  name: string;
  sizeBytes: number;
  mimeType: string;
  storagePath?: string;
  downloadUrl?: string;
};

export type ProjectSubmissionRecord = {
  id: string;
  userId: string;
  learnerName: string;
  learnerEmail: string;
  projectSlug: string;
  projectTitle: string;
  customProjectTitle?: string;
  pathwaySlug: string;
  cohortName: string;
  githubUrl: string;
  deploymentUrl: string | null;
  presentationVideoUrl?: string | null;
  technologiesUsed?: string[];
  supportingEvidence: string | null;
  supportingFiles?: SupportingFileMeta[];
  artifactUrl: string;
  summary: string;
  reflection: string;
  status: ProjectSubmissionStatus;
  mentorName: string;
  mentorFeedback: string | null;
  reviewedAt: string | null;
  submittedAt: string;
};

export type MentorMessageRecord = {
  id: string;
  userId: string;
  learnerName: string;
  projectSlug: string | null;
  nodeId: string | null;
  topic: string;
  authorRole: "student" | "mentor";
  authorName: string;
  body: string;
  resolved: boolean;
  createdAt: string;
};

export type LearningEvidenceRecord = {
  id: string;
  userId: string;
  title: string;
  kind: "concept" | "project_submission" | "mentor_approval";
  pathwayTitle: string;
  relatedSlug: string;
  recordedAt: string;
};

export type CohortRecord = {
  id: string;
  name: string;
  pathwaySlug: string;
  mentorName: string;
  mentorEmail: string;
  learnerCount: number;
  status: "active" | "upcoming" | "archived";
};
