import assert from "node:assert/strict";
import test from "node:test";
import {
  canAccessCourseProject,
  canAccessInternshipTasks,
  computeUnifiedProgrammeProgression,
} from "../../lib/learning/progression";
import { POST as workspacePost } from "../../app/api/workspace/learner/route";
import { DEFAULT_COURSE_ID, DEFAULT_PROJECT_SLUG } from "../../lib/courses/catalog";
import { createInternAccount, resetInternDirectoryForTest } from "../../lib/auth/intern-store";
import {
  resetCoursesStoreForTest,
  syncInternCourseAssignments,
} from "../../lib/courses/store";
import { resetMemoryStoreForTest } from "../../lib/certifications/store";
import { resetWorkspaceStoreForTest } from "../../lib/learning-workspace-store";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
} from "../../lib/firebase/server";

test("7-step Flowgrid progression remains locked until course assignment, lessons, assessment, and project milestones complete", () => {
  // 1. Course assigned, partial lessons
  const step2 = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: 4,
    totalLessonCount: 32,
    quizPassed: false,
    projectStatus: "not_started",
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });

  assert.equal(step2.completedStepsCount, 1);
  assert.equal(step2.totalStepsCount, 7);
  assert.equal(step2.remainingStepsCount, 6);
  assert.equal(step2.currentStep.key, "learning_modules");
  assert.equal(step2.steps[0].status, "completed");
  assert.equal(step2.steps[1].status, "active");
  for (let i = 2; i < step2.steps.length; i += 1) {
    assert.equal(step2.steps[i].status, "locked");
  }
  assert.equal(step2.canAccessProject, false);
  assert.equal(step2.projectStageStatus, "locked");

  // 2. Lessons finished, final assessment still pending
  const step3 = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: 32,
    totalLessonCount: 32,
    quizPassed: false,
    projectStatus: "not_started",
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });
  assert.equal(step3.completedStepsCount, 2);
  assert.equal(step3.currentStep.key, "modules_completed");
  assert.equal(step3.canAccessProject, false);

  // 3. Assessment passed -> Final Project unlocked
  const step4 = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: 32,
    totalLessonCount: 32,
    quizPassed: true,
    projectStatus: "not_started",
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });
  assert.equal(step4.completedStepsCount, 3);
  assert.equal(step4.currentStep.key, "project_unlocked");
  assert.equal(step4.canAccessProject, true);
  assert.equal(step4.projectStageStatus, "available");

  // 4. Improvements requested keeps project_submitted active
  const revision = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: 32,
    totalLessonCount: 32,
    quizPassed: true,
    projectStatus: "revision_required",
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });
  assert.equal(revision.currentStep.key, "project_submitted");
  assert.equal(revision.projectStageStatus, "revision_required");

  // 5. Project approved -> 100% Course Completed (no certificate step)
  const completed = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: 32,
    totalLessonCount: 32,
    quizPassed: true,
    projectStatus: "approved",
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });
  assert.equal(completed.completedStepsCount, 7);
  assert.equal(completed.remainingStepsCount, 0);
  assert.equal(completed.overallProgressPercent, 100);
  assert.equal(completed.programCompleted, true);
  assert.equal(completed.currentActivity, "Course Completed");
});

test("prerequisite guards explain missing steps cleanly", () => {
  const notAssigned = canAccessCourseProject({
    enrolled: false,
    completedLessonCount: 0,
    totalLessonCount: 32,
    quizPassed: false,
  });
  assert.equal(notAssigned.allowed, false);
  assert.match(notAssigned.reason ?? "", /administrator to assign/i);

  const taskLocked = canAccessInternshipTasks({
    allModulesAndQuizDone: true,
    projectApproved: false,
  });
  assert.equal(taskLocked.allowed, false);
  assert.match(taskLocked.reason ?? "", /mentor approval/i);
});

test("POST /api/workspace/learner enforces 401 unauthenticated and 403 prerequisite gating for build-award-worthy-website", async () => {
  resetMemoryStoreForTest();
  resetCoursesStoreForTest();
  resetWorkspaceStoreForTest();
  resetInternDirectoryForTest({ disableDisk: true });

  // Unauthenticated request returns 401
  const unauthRes = await workspacePost(
    new Request("http://localhost:3000/api/workspace/learner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "start_project",
        projectSlug: DEFAULT_PROJECT_SLUG,
      }),
    }),
  );
  assert.equal(unauthRes.status, 401);

  const created = await createInternAccount({
    name: "Neha Rao",
    email: "neha.rao@flowgrid.internal",
    password: "InternPassword#2026",
    assignedCourseIds: [DEFAULT_COURSE_ID],
  });
  assert.ok(created.intern);
  await syncInternCourseAssignments({
    userId: created.intern.id,
    assignedCourseIds: [DEFAULT_COURSE_ID],
    isActive: true,
  });

  const internToken = createSignedSessionToken({
    uid: created.intern.id,
    email: created.intern.email,
    displayName: created.intern.name,
    avatarUrl: null,
    emailVerified: true,
    authProvider: "password",
    role: "student",
  });
  const authHeaders = {
    "Content-Type": "application/json",
    cookie: `${FIREBASE_SESSION_COOKIE_NAME}=${internToken}`,
  };

  // Starting final project before finishing lessons returns 403
  const req = new Request("http://localhost:3000/api/workspace/learner", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      action: "start_project",
      projectSlug: DEFAULT_PROJECT_SLUG,
    }),
  });
  const res = await workspacePost(req);
  assert.equal(res.status, 403);
  const body = (await res.json()) as { error?: string };
  assert.match(body.error ?? "", /Complete all learning modules/i);

  // Submitting project directly before prerequisites also returns 403
  const submitRes = await workspacePost(
    new Request("http://localhost:3000/api/workspace/learner", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        action: "submit_project",
        projectSlug: DEFAULT_PROJECT_SLUG,
        customProjectTitle: "Kanso Studio",
        githubUrl: "https://github.com/flowgrid/kanso-studio",
        deploymentUrl: "https://kanso-studio.vercel.app",
        technologiesUsed: ["React", "GSAP", "Three.js"],
        summary: "Attempting direct API project submission before module completion.",
      }),
    }),
  );
  assert.equal(submitRes.status, 403);
});
