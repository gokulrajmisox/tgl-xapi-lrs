import { NextResponse } from "next/server";
import { z } from "zod";
import { resolveCurrentActor } from "@/lib/certifications/store";
import {
  getUserCourseProgressMap,
  getUserCourseQuizAttempt,
  hasActiveCourseEnrollment,
  listAllCoursesRaw,
} from "@/lib/courses/store";
import { canAccessCourseProject } from "@/lib/learning/progression";
import {
  getLearnerSnapshot,
  getLearnerSnapshotAsync,
  postMentorMessage,
  setLearnerNodeState,
  startLearnerProjectWork,
  submitLearnerProjectWork,
  syncMentorMessageToFirestore,
  syncWorkspaceSubmissionToFirestore,
  toggleLearnerSavedItem,
} from "@/lib/learning-workspace-store";

const ActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_node"),
    nodeId: z.string().min(1).max(120),
    state: z.enum(["not_started", "active", "completed"]),
  }),
  z.object({
    action: z.literal("toggle_save"),
    itemKey: z.string().min(1).max(160),
  }),
  z.object({
    action: z.literal("start_project"),
    projectSlug: z.string().min(1).max(120),
  }),
  z.object({
    action: z.literal("submit_project"),
    projectSlug: z.string().min(1).max(120),
    customProjectTitle: z.string().trim().min(3, "Provide a project title").max(160).optional(),
    githubUrl: z.string().url("Provide a valid GitHub repository URL").optional(),
    artifactUrl: z.string().url("Provide a valid repository URL").optional(),
    deploymentUrl: z
      .string()
      .trim()
      .url("Provide a valid live deployment URL")
      .optional()
      .or(z.literal("")),
    technologiesUsed: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
    presentationVideoUrl: z
      .string()
      .trim()
      .url("Provide a valid presentation video URL")
      .optional()
      .or(z.literal("")),
    supportingEvidence: z.string().trim().max(1200).optional().default(""),
    supportingFiles: z
      .array(
        z.object({
          name: z.string().trim().min(1).max(160),
          sizeBytes: z.number().int().min(0).max(50 * 1024 * 1024),
          mimeType: z.string().trim().max(120).default("application/octet-stream"),
        }),
      )
      .max(5)
      .optional()
      .default([]),
    summary: z.string().trim().min(10, "Include a brief summary of what you built").max(1200),
    reflection: z.string().trim().max(1200).default(""),
  }),
  z.object({
    action: z.literal("ask_mentor"),
    projectSlug: z.string().nullable().optional(),
    nodeId: z.string().nullable().optional(),
    topic: z.string().trim().min(3).max(160),
    body: z.string().trim().min(5, "Write a clear question for your mentor").max(1500),
  }),
]);

async function checkLinkedCourseProjectPrerequisite(params: {
  userId: string;
  role: "student" | "admin";
  projectSlug: string;
}): Promise<{ allowed: boolean; reason: string | null }> {
  if (params.role === "admin") return { allowed: true, reason: null };
  const allCourses = await listAllCoursesRaw(true);
  const linkedCourse = allCourses.find((c) => c.project.slug === params.projectSlug);
  if (!linkedCourse) return { allowed: true, reason: null };

  const enrolled = await hasActiveCourseEnrollment(params.userId, linkedCourse.id);
  const [progressMap, quizAttempt] = enrolled
    ? await Promise.all([
        getUserCourseProgressMap(params.userId, linkedCourse.id),
        getUserCourseQuizAttempt(params.userId, linkedCourse.id),
      ])
    : [{} as Record<string, { status: string }>, null];

  const allLessons = linkedCourse.modules.flatMap((m) => m.lessons);
  const completedCount = allLessons.filter(
    (l) => progressMap[l.id]?.status === "completed",
  ).length;

  return canAccessCourseProject({
    enrolled,
    completedLessonCount: completedCount,
    totalLessonCount: allLessons.length,
    quizPassed: Boolean(quizAttempt?.passed),
  });
}

export async function GET(request: Request) {
  const { user } = await resolveCurrentActor({ request });
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  return NextResponse.json(
    {
      user,
      workspace: await getLearnerSnapshotAsync(user.id),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const { user } = await resolveCurrentActor({ request });
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const actor = user;

  const parsed = ActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid workspace action." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  if (input.action === "toggle_node") {
    const workspace = setLearnerNodeState({
      userId: actor.id,
      nodeId: input.nodeId,
      state: input.state,
    });
    return NextResponse.json({ workspace });
  }

  if (input.action === "toggle_save") {
    const savedItems = toggleLearnerSavedItem({
      userId: actor.id,
      itemKey: input.itemKey,
    });
    return NextResponse.json({ savedItems, workspace: getLearnerSnapshot(actor.id) });
  }

  if (input.action === "start_project") {
    const gate = await checkLinkedCourseProjectPrerequisite({
      userId: actor.id,
      role: actor.role,
      projectSlug: input.projectSlug,
    });
    if (!gate.allowed) {
      return NextResponse.json(
        { error: gate.reason ?? "Complete learning modules and graded quiz first." },
        { status: 403 },
      );
    }

    const result = startLearnerProjectWork({
      userId: actor.id,
      learnerName: actor.name,
      learnerEmail: actor.email,
      projectSlug: input.projectSlug,
    });
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    if (result.submission) {
      await syncWorkspaceSubmissionToFirestore(result.submission);
    }
    return NextResponse.json({
      submission: result.submission,
      workspace: getLearnerSnapshot(actor.id),
    });
  }

  if (input.action === "submit_project") {
    const gate = await checkLinkedCourseProjectPrerequisite({
      userId: actor.id,
      role: actor.role,
      projectSlug: input.projectSlug,
    });
    if (!gate.allowed) {
      return NextResponse.json(
        { error: gate.reason ?? "Complete learning modules and graded quiz first." },
        { status: 403 },
      );
    }

    const githubUrl = input.githubUrl || input.artifactUrl;
    if (!githubUrl) {
      return NextResponse.json(
        { error: "Provide a valid GitHub repository URL." },
        { status: 400 },
      );
    }
    const result = submitLearnerProjectWork({
      userId: actor.id,
      learnerName: actor.name,
      learnerEmail: actor.email,
      projectSlug: input.projectSlug,
      customProjectTitle: input.customProjectTitle,
      githubUrl,
      deploymentUrl: input.deploymentUrl || null,
      technologiesUsed: input.technologiesUsed ?? [],
      presentationVideoUrl: input.presentationVideoUrl || null,
      supportingEvidence: input.supportingEvidence || null,
      supportingFiles: input.supportingFiles ?? [],
      artifactUrl: githubUrl,
      summary: input.summary,
      reflection: input.reflection,
    });
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }
    if (result.submission) {
      await syncWorkspaceSubmissionToFirestore(result.submission);
    }
    return NextResponse.json({
      submission: result.submission,
      workspace: getLearnerSnapshot(actor.id),
    });
  }

  const message = postMentorMessage({
    userId: actor.id,
    learnerName: actor.name,
    projectSlug: input.projectSlug ?? null,
    nodeId: input.nodeId ?? null,
    topic: input.topic,
    authorRole: "student",
    authorName: actor.name,
    body: input.body,
  });
  await syncMentorMessageToFirestore(message);

  return NextResponse.json({
    message,
    workspace: getLearnerSnapshot(actor.id),
  });
}
