import type { ProjectSubmissionStatus } from "@/lib/learning-workspace-store";

export type ProgressionStepKey =
  | "enrolled"
  | "learning_modules"
  | "modules_completed"
  | "project_unlocked"
  | "project_submitted"
  | "project_approved"
  | "program_completed";

export type ProgressionStepState = "completed" | "active" | "locked";

export type ProgressionStep = {
  stepNumber: number;
  key: ProgressionStepKey;
  title: string;
  description: string;
  status: ProgressionStepState;
  lockReason: string | null;
  statusLabel: string;
};

export type ProjectStageStatus =
  | "locked"
  | "available"
  | "not_submitted"
  | "submitted"
  | "under_review"
  | "revision_required"
  | "approved";

export type UnifiedProgrammeProgression = {
  steps: ProgressionStep[];
  overallProgressPercent: number;
  completedStepsCount: number;
  totalStepsCount: number;
  remainingStepsCount: number;
  currentStep: ProgressionStep;
  currentActivity: string;
  nextRequirement: string;
  projectStageStatus: ProjectStageStatus;
  canAccessProject: boolean;
  canSubmitProject: boolean;
  projectLockReason: string | null;
  canSubmitInternshipTasks: boolean;
  internshipTaskLockReason: string | null;
  allModulesAndQuizDone: boolean;
  projectApproved: boolean;
  internshipTasksApproved: boolean;
  programCompleted: boolean;
};

export type ProgressionInput = {
  enrolled: boolean;
  completedLessonCount: number;
  totalLessonCount: number;
  quizPassed: boolean;
  projectStatus: "not_started" | ProjectSubmissionStatus;
  hasInternshipTrack: boolean;
  totalInternshipTasks: number;
  approvedInternshipTasksCount: number;
  internshipFinalApproved: boolean;
};

export function canAccessCourseProject(params: {
  enrolled: boolean;
  completedLessonCount: number;
  totalLessonCount: number;
  quizPassed: boolean;
}): { allowed: boolean; reason: string | null } {
  if (!params.enrolled) {
    return {
      allowed: false,
      reason: "Ask your Flowgrid administrator to assign this course to unlock modules and projects.",
    };
  }
  const lessonsDone =
    params.totalLessonCount > 0 && params.completedLessonCount >= params.totalLessonCount;
  if (!lessonsDone) {
    return {
      allowed: false,
      reason: `Complete all learning modules (${params.completedLessonCount}/${params.totalLessonCount} lessons) before starting the project assignment.`,
    };
  }
  if (!params.quizPassed) {
    return {
      allowed: false,
      reason: "Pass the graded module assessment quiz before unlocking the project assignment.",
    };
  }
  return { allowed: true, reason: null };
}

export function canAccessInternshipTasks(params: {
  allModulesAndQuizDone: boolean;
  projectApproved: boolean;
}): { allowed: boolean; reason: string | null } {
  if (!params.allModulesAndQuizDone) {
    return {
      allowed: false,
      reason: "Complete all learning modules and pass the graded quiz first.",
    };
  }
  if (!params.projectApproved) {
    return {
      allowed: false,
      reason: "Earn mentor approval on your practical project before submitting sprint tasks.",
    };
  }
  return { allowed: true, reason: null };
}

export function computeUnifiedProgrammeProgression(
  input: ProgressionInput,
): UnifiedProgrammeProgression {
  const lessonsDone =
    input.enrolled &&
    input.totalLessonCount > 0 &&
    input.completedLessonCount >= input.totalLessonCount;
  const allModulesAndQuizDone = lessonsDone && input.quizPassed;
  const projectAccess = canAccessCourseProject({
    enrolled: input.enrolled,
    completedLessonCount: input.completedLessonCount,
    totalLessonCount: input.totalLessonCount,
    quizPassed: input.quizPassed,
  });

  const projectStartedOrFurther =
    allModulesAndQuizDone && input.projectStatus !== "not_started";
  const projectSubmittedOrFurther =
    allModulesAndQuizDone &&
    (input.projectStatus === "submitted" ||
      input.projectStatus === "under_review" ||
      input.projectStatus === "approved");
  const projectApproved = allModulesAndQuizDone && input.projectStatus === "approved";

  const internshipTasksApproved = input.hasInternshipTrack
    ? input.totalInternshipTasks === 0 ||
      input.approvedInternshipTasksCount >= input.totalInternshipTasks
    : true;

  const programCompleted =
    projectApproved &&
    internshipTasksApproved &&
    (input.hasInternshipTrack ? input.internshipFinalApproved : true);

  const taskAccess = canAccessInternshipTasks({
    allModulesAndQuizDone,
    projectApproved,
  });

  const projectStageStatus: ProjectStageStatus = !projectAccess.allowed
    ? "locked"
    : input.projectStatus === "not_started"
      ? "available"
      : input.projectStatus === "in_progress"
        ? "not_submitted"
        : input.projectStatus === "revision_required"
          ? "revision_required"
          : input.projectStatus;

  const stepDoneFlags: boolean[] = [
    input.enrolled,
    lessonsDone,
    allModulesAndQuizDone,
    projectStartedOrFurther,
    projectSubmittedOrFurther,
    projectApproved,
    programCompleted,
  ];

  for (let i = 1; i < stepDoneFlags.length; i += 1) {
    if (!stepDoneFlags[i - 1]) {
      stepDoneFlags[i] = false;
    }
  }

  const firstIncompleteIdx = stepDoneFlags.findIndex((done) => !done);
  const stepStateAt = (idx: number): ProgressionStepState => {
    if (stepDoneFlags[idx]) return "completed";
    if (firstIncompleteIdx === idx) return "active";
    return "locked";
  };

  const remainingLessons = Math.max(0, input.totalLessonCount - input.completedLessonCount);
  const remainingTasks = Math.max(
    0,
    input.totalInternshipTasks - input.approvedInternshipTasksCount,
  );

  const stepDefinitions: Array<Omit<ProgressionStep, "stepNumber" | "status">> = [
    {
      key: "enrolled",
      title: "Course Assigned",
      description: "Administrator assignment unlocking course lessons, quizzes, and practical capstone.",
      lockReason: input.enrolled ? null : "Contact your Flowgrid administrator to assign this course.",
      statusLabel: input.enrolled ? "Assigned" : "Not assigned",
    },
    {
      key: "learning_modules",
      title: "Learning Modules",
      description: `Read study notes, complete exercises & knowledge checks (${input.completedLessonCount}/${input.totalLessonCount} lessons).`,
      lockReason: input.enrolled ? null : "Course assignment required first.",
      statusLabel: lessonsDone
        ? "Module Completed"
        : `${input.completedLessonCount}/${input.totalLessonCount} lessons`,
    },
    {
      key: "modules_completed",
      title: "Modules & Quiz Completed",
      description: "Pass the graded assessment quiz after finishing your learning lessons.",
      lockReason: lessonsDone
        ? null
        : `Finish ${remainingLessons} remaining lesson${remainingLessons === 1 ? "" : "s"} to unlock the graded quiz check.`,
      statusLabel: allModulesAndQuizDone
        ? "Module Completed"
        : lessonsDone
          ? "Quiz pending"
          : "Locked",
    },
    {
      key: "project_unlocked",
      title: "Project Assignment Unlocked",
      description: "Review project brief, instructions, and start your hands-on build.",
      lockReason: projectAccess.reason,
      statusLabel: projectStartedOrFurther
        ? "Started"
        : allModulesAndQuizDone
          ? "Available"
          : "Locked",
    },
    {
      key: "project_submitted",
      title: "Project Submitted",
      description: "Submit your GitHub repository, demo link, supporting files, and summary.",
      lockReason: projectStartedOrFurther
        ? null
        : "Unlock and start your project assignment first.",
      statusLabel:
        input.projectStatus === "revision_required"
          ? "Improvements Requested"
          : projectSubmittedOrFurther
            ? "Submitted"
            : projectStartedOrFurther
              ? "Ready to submit"
              : "Locked",
    },
    {
      key: "project_approved",
      title: "Project Approved",
      description: "Administrator reviews live website, GitHub repository, and approves your capstone.",
      lockReason: projectSubmittedOrFurther
        ? null
        : input.projectStatus === "revision_required"
          ? "Address administrator feedback, redeploy, and resubmit your project."
          : "Submit your final interactive website for administrator review.",
      statusLabel: projectApproved
        ? "Approved"
        : input.projectStatus === "under_review"
          ? "Under Review"
          : input.projectStatus === "submitted"
            ? "Submitted"
            : "Locked",
    },
    {
      key: "program_completed",
      title: "Course Completed",
      description: input.hasInternshipTrack
        ? `Complete ${input.totalInternshipTasks} sprint tasks and earn final review sign-off.`
        : "All 8 creative web modules, quizzes, and flagship capstone verified.",
      lockReason: projectApproved
        ? null
        : "Your Final Project must be approved by an administrator first.",
      statusLabel: programCompleted
        ? "Course Completed"
        : projectApproved
          ? input.hasInternshipTrack
            ? `${input.approvedInternshipTasksCount}/${input.totalInternshipTasks} tasks approved`
            : "Course Completed"
          : "Locked",
    },
  ];

  const steps: ProgressionStep[] = stepDefinitions.map((def, idx) => ({
    stepNumber: idx + 1,
    ...def,
    status: stepStateAt(idx),
  }));

  const completedStepsCount = steps.filter((s) => s.status === "completed").length;
  const totalStepsCount = steps.length;
  const remainingStepsCount = totalStepsCount - completedStepsCount;
  const overallProgressPercent = Math.round((completedStepsCount / totalStepsCount) * 100);
  const currentStep =
    steps.find((s) => s.status === "active") ?? steps[steps.length - 1];

  const currentActivity =
    completedStepsCount === totalStepsCount
      ? "Course Completed"
      : `${currentStep.title} (${currentStep.statusLabel})`;

  const nextRequirement = (() => {
    if (completedStepsCount === totalStepsCount) {
      return "Course Completed. All modules, assessments, and project milestones are verified.";
    }
    switch (currentStep.key) {
      case "enrolled":
        return "Request course assignment from your Flowgrid administrator.";
      case "learning_modules":
        return `Complete ${remainingLessons} remaining lesson${remainingLessons === 1 ? "" : "s"} to unlock the graded quiz.`;
      case "modules_completed":
        return "Pass the graded course assessment quiz to unlock your practical project.";
      case "project_unlocked":
        return "Open the Project Assignment section and click Start Project.";
      case "project_submitted":
        return input.projectStatus === "revision_required"
          ? "Review mentor comments, update your repository, and resubmit your project."
          : "Submit your GitHub URL and project summary for mentor review.";
      case "project_approved":
        return "Your project is queued with your mentor. Check back shortly for review feedback.";
      case "program_completed":
        return remainingTasks > 0
          ? `Submit & get approval on ${remainingTasks} sprint task${remainingTasks === 1 ? "" : "s"} for final course completion.`
          : "All sprint tasks are approved — awaiting final mentor completion confirmation.";
    }
  })();

  return {
    steps,
    overallProgressPercent,
    completedStepsCount,
    totalStepsCount,
    remainingStepsCount,
    currentStep,
    currentActivity,
    nextRequirement,
    projectStageStatus,
    canAccessProject: projectAccess.allowed,
    canSubmitProject: projectAccess.allowed && input.projectStatus !== "approved",
    projectLockReason: projectAccess.reason,
    canSubmitInternshipTasks: taskAccess.allowed,
    internshipTaskLockReason: taskAccess.reason,
    allModulesAndQuizDone,
    projectApproved,
    internshipTasksApproved,
    programCompleted,
  };
}
