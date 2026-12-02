import {
  listInternships,
  listStudentApplications,
  type InternshipApplicationRecord,
  type InternshipRecord,
  type SandboxUser,
} from "@/lib/certifications/store";
import {
  getCourseDetailForActor,
  listUserCourseEnrollments,
  type CourseDetailResponse,
} from "@/lib/courses/store";
import {
  getLearnerSnapshotAsync,
  type ProjectSubmissionRecord,
} from "@/lib/learning-workspace-store";
import {
  computeUnifiedProgrammeProgression,
  type UnifiedProgrammeProgression,
} from "./progression";

export type ProgrammeWorkspacePayload = {
  detail: CourseDetailResponse;
  internshipTrack: InternshipRecord | null;
  internshipApplication: InternshipApplicationRecord | null;
  progression: UnifiedProgrammeProgression | null;
  enrolledAt: string | null;
  completedOn: string | null;
  projectSubmissions: ProjectSubmissionRecord[];
};

export async function buildProgrammeWorkspacePayload(params: {
  slug: string;
  user: SandboxUser | null;
}): Promise<ProgrammeWorkspacePayload | null> {
  const userId = params.user?.id ?? null;
  const detail = await getCourseDetailForActor({
    slug: params.slug,
    userId,
    bypassLockForAdmin: params.user?.role === "admin",
  });

  if (!detail) return null;

  const [internships, applications, enrollments, snapshot] = await Promise.all([
    listInternships(),
    userId ? listStudentApplications(userId) : Promise.resolve([]),
    userId ? listUserCourseEnrollments(userId) : Promise.resolve([]),
    userId ? getLearnerSnapshotAsync(userId) : Promise.resolve(null),
  ]);

  const internshipTrack =
    internships.find((i) => i.slug === detail.course.linkedInternshipSlug) ?? null;
  const internshipApplication = internshipTrack
    ? applications.find((a) => a.internship_id === internshipTrack.id) ?? null
    : null;

  const matchingEnrollment =
    enrollments.find(
      (e) => e.courseId === detail.course.id && e.status === "active",
    ) ?? null;

  const projectSubmissions = snapshot
    ? snapshot.submissions.filter(
        (s) => s.projectSlug === detail.course.projectSlug,
      )
    : [];

  let progression: UnifiedProgrammeProgression | null = null;
  if (!detail.locked) {
    const tasks = internshipTrack?.tasks ?? [];
    const taskSubs = internshipApplication?.task_submissions ?? [];
    const approvedTasksCount = tasks.filter(
      (t) => taskSubs.find((s) => s.taskId === t.id)?.status === "approved",
    ).length;

    progression = computeUnifiedProgrammeProgression({
      enrolled: detail.enrolled || params.user?.role === "admin",
      completedLessonCount: detail.course.completedLessonCount,
      totalLessonCount: detail.course.lessonCount,
      quizPassed: detail.course.quizPassed,
      projectStatus: detail.internshipEligibility.projectStatus,
      hasInternshipTrack: Boolean(internshipTrack),
      totalInternshipTasks: tasks.length,
      approvedInternshipTasksCount: approvedTasksCount,
      internshipFinalApproved: Boolean(
        internshipApplication?.status === "completed" &&
          internshipApplication?.mentor_approved,
      ),
    });
  }

  return {
    detail,
    internshipTrack,
    internshipApplication,
    progression,
    enrolledAt: matchingEnrollment?.enrolledAt ?? null,
    completedOn: internshipApplication?.completed_at ?? null,
    projectSubmissions,
  };
}
