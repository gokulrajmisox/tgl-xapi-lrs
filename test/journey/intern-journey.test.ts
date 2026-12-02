import assert from "node:assert/strict";
import test from "node:test";
import {
  changeFlowgridPassword,
  createInternAccount,
  resetInternDirectoryForTest,
  verifyFlowgridCredentials,
} from "../../lib/auth/intern-store";
import {
  DEFAULT_COURSE_ID,
  DEFAULT_COURSE_SLUG,
  DEFAULT_PROJECT_SLUG,
  SEED_COURSES,
} from "../../lib/courses/catalog";
import {
  completeLessonPracticalExercise,
  getCourseDetailForActor,
  resetCoursesStoreForTest,
  submitCourseAssignment,
  submitCourseQuiz,
  submitLessonKnowledgeCheck,
  submitModuleQuiz,
  syncInternCourseAssignments,
  updateCourseLessonProgress,
} from "../../lib/courses/store";
import { computeUnifiedProgrammeProgression } from "../../lib/learning/progression";
import { buildLearningUniverseSnapshot } from "../../lib/learning/skills-universe";
import {
  getProjectStatusForUser,
  resetWorkspaceStoreForTest,
  reviewLearnerSubmission,
  startLearnerProjectWork,
  submitLearnerProjectWork,
} from "../../lib/learning-workspace-store";
import { getProjectGuidance, learningProjects } from "../../lib/learning-graph";

test("End-to-end Flowgrid intern journey: Admin creates intern -> password change -> assigned course -> exercises + quizzes + 8 modules -> capstone submission -> admin approval", async () => {
  resetInternDirectoryForTest({ disableDisk: true });
  resetCoursesStoreForTest();
  resetWorkspaceStoreForTest();

  const tempPassword = "TempIntern#Init2026";
  const newPassword = "FlowgridCreative#2026";

  // 1. Admin creates intern and assigns Creative Web Development
  const provisioned = await createInternAccount({
    name: "Kavya Nair",
    email: "kavya.nair@flowgrid.internal",
    password: tempPassword,
    cohort: "Studio Design & Web Q1",
    assignedCourseIds: [DEFAULT_COURSE_ID],
  });
  assert.ok(provisioned.intern);
  const internId = provisioned.intern.id;

  // Sign in triggers mustChangePassword
  const firstSignIn = await verifyFlowgridCredentials({
    email: "kavya.nair@flowgrid.internal",
    password: tempPassword,
  });
  assert.equal(firstSignIn.ok, true);
  if (!firstSignIn.ok) return;
  assert.equal(firstSignIn.actor.mustChangePassword, true);

  // Change password before learning
  const changed = await changeFlowgridPassword({
    actor: firstSignIn.actor,
    currentPassword: tempPassword,
    newPassword,
  });
  assert.equal(changed.ok, true);
  if (!changed.ok) return;
  assert.equal(changed.actor.mustChangePassword, false);

  // Before course sync, unassigned intern cannot submit quiz or assignment
  const blockedQuiz = await submitCourseQuiz({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    answers: { "q-cw-final-1": 0, "q-cw-final-2": 0, "q-cw-final-3": 0, "q-cw-final-4": 0 },
  });
  assert.equal(blockedQuiz.statusCode, 403);

  const blockedAssignment = await submitCourseAssignment({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    assignmentId: "asgn-cw-1",
    submissionText: "Verified gating before admin assigns course.",
  });
  assert.equal(blockedAssignment.statusCode, 403);

  // 2. Sync admin course assignment
  await syncInternCourseAssignments({
    userId: internId,
    assignedCourseIds: [DEFAULT_COURSE_ID],
    isActive: true,
  });

  const detail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: internId,
  });
  assert.ok(detail && !detail.locked);
  assert.equal(detail.modules.length, 8);

  // 3. Complete every lesson across all 8 modules with practical exercise + knowledge check + module quiz
  const seedCourse = SEED_COURSES[0];
  for (const mod of seedCourse.modules) {
    for (const les of mod.lessons) {
      await completeLessonPracticalExercise({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        lessonId: les.id,
        completed: true,
      });
      await submitLessonKnowledgeCheck({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        lessonId: les.id,
        selectedIndex: les.knowledgeCheck?.correctIndex ?? 0,
      });
      const lessonRes = await updateCourseLessonProgress({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        lessonId: les.id,
        status: "completed",
      });
      assert.ok(!lessonRes.error, `Failed completing ${les.id}: ${lessonRes.error}`);
    }

    if (mod.moduleQuiz) {
      const modAnswers = Object.fromEntries(
        mod.moduleQuiz.questions.map((q) => [q.id, q.correctIndex]),
      );
      const mq = await submitModuleQuiz({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        moduleId: mod.id,
        answers: modAnswers,
      });
      assert.equal(mq.attempt?.passed, true);
    }
  }

  // Submit course assignment
  const asgnRes = await submitCourseAssignment({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    assignmentId: "asgn-cw-1",
    submissionText: "Authored DESIGN.md studio typography tokens and color palette.",
    artifactUrl: "https://github.com/kavya/atelier-design-system",
  });
  assert.ok(asgnRes.submissions?.["asgn-cw-1"]);

  // Wrong final assessment score fails first, then passing attempt succeeds
  const failedQuiz = await submitCourseQuiz({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    answers: { "q-cw-final-1": 2, "q-cw-final-2": 2, "q-cw-final-3": 2, "q-cw-final-4": 2 },
  });
  assert.equal(failedQuiz.attempt?.passed, false);

  const passedQuiz = await submitCourseQuiz({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    answers: { "q-cw-final-1": 0, "q-cw-final-2": 0, "q-cw-final-3": 0, "q-cw-final-4": 0 },
  });
  assert.equal(passedQuiz.attempt?.passed, true);
  assert.equal(passedQuiz.attempt?.scorePercent, 100);

  // 4. Final Website Capstone lifecycle: not_started -> in_progress -> submitted -> under_review -> revision_required -> submitted -> approved
  assert.equal(getProjectStatusForUser(internId, DEFAULT_PROJECT_SLUG), "not_started");

  const started = startLearnerProjectWork({
    userId: internId,
    learnerName: "Kavya Nair",
    learnerEmail: "kavya.nair@flowgrid.internal",
    projectSlug: DEFAULT_PROJECT_SLUG,
  });
  assert.equal(started.submission?.status, "in_progress");

  const firstSubmit = submitLearnerProjectWork({
    userId: internId,
    learnerName: "Kavya Nair",
    learnerEmail: "kavya.nair@flowgrid.internal",
    projectSlug: DEFAULT_PROJECT_SLUG,
    customProjectTitle: "Solstice Hospitality Flagship",
    githubUrl: "https://github.com/kavya/solstice-hospitality",
    deploymentUrl: "https://solstice-hospitality.vercel.app",
    presentationVideoUrl: "https://www.loom.com/share/solstice99",
    technologiesUsed: ["React", "GSAP", "Lenis", "React Three Fiber", "Tailwind CSS"],
    summary: "Built a 6-section interactive hospitality site with 3D architectural atrium hero.",
    reflection: "Tuned mobile 390px spacing and GLTF lighting.",
  });
  assert.equal(firstSubmit.submission?.status, "submitted");

  const underReview = reviewLearnerSubmission({
    submissionId: firstSubmit.submission!.id,
    decision: "under_review",
    mentorFeedback: "Inspecting responsive breakpoints and ScrollTrigger cleanup.",
    mentorName: "Gokul Raj",
  });
  assert.equal(underReview.submission?.status, "under_review");

  const revReq = reviewLearnerSubmission({
    submissionId: firstSubmit.submission!.id,
    decision: "revision_required",
    mentorFeedback: "Add focus-visible rings on custom nav trigger and verify 390px height.",
    mentorName: "Gokul Raj",
  });
  assert.equal(revReq.submission?.status, "revision_required");

  const resubmit = submitLearnerProjectWork({
    userId: internId,
    learnerName: "Kavya Nair",
    learnerEmail: "kavya.nair@flowgrid.internal",
    projectSlug: DEFAULT_PROJECT_SLUG,
    customProjectTitle: "Solstice Hospitality Flagship",
    githubUrl: "https://github.com/kavya/solstice-hospitality",
    deploymentUrl: "https://solstice-hospitality.vercel.app",
    presentationVideoUrl: "https://www.loom.com/share/solstice99",
    technologiesUsed: ["React", "GSAP", "Lenis", "React Three Fiber", "Tailwind CSS"],
    summary: "Fixed mobile hero overflow and added accessible focus-visible outlines.",
    reflection: "Verified zero console errors on live Vercel deployment.",
  });
  assert.equal(resubmit.submission?.status, "submitted");

  const approvedProj = reviewLearnerSubmission({
    submissionId: resubmit.submission!.id,
    decision: "approved",
    mentorFeedback: "Award-worthy visual craft, responsive 3D scene, and crisp deployment.",
    mentorName: "Gokul Raj",
  });
  assert.equal(approvedProj.submission?.status, "approved");

  // 5. Progression & Skill Constellation both reach 100% completion cleanly
  const totalLessons = seedCourse.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const progression = computeUnifiedProgrammeProgression({
    enrolled: true,
    completedLessonCount: totalLessons,
    totalLessonCount: totalLessons,
    quizPassed: true,
    projectStatus: getProjectStatusForUser(internId, DEFAULT_PROJECT_SLUG),
    hasInternshipTrack: false,
    totalInternshipTasks: 0,
    approvedInternshipTasksCount: 0,
    internshipFinalApproved: false,
  });
  assert.equal(progression.overallProgressPercent, 100);
  assert.equal(progression.programCompleted, true);

  const finalDetail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: internId,
  });
  const universe = buildLearningUniverseSnapshot({
    courseDetails: finalDetail ? [finalDetail] : [],
    submissions: approvedProj.submission ? [approvedProj.submission] : [],
    internships: [],
    applications: [],
  });
  assert.equal(universe.metrics.projectsApprovedCount, 1);
  assert.equal(universe.metrics.coursesCompletedCount, 1);
  assert.equal(universe.nodes.find((n) => n.id === "cap-cw-website")?.status, "acquired");
});

test("Flowgrid capstone project guidance lists clear deliverables and supporting files persist", () => {
  resetWorkspaceStoreForTest();
  assert.equal(learningProjects.length, 1);
  for (const project of learningProjects) {
    const guidance = getProjectGuidance(project);
    assert.ok(guidance.whyItMatters.length > 10);
    assert.ok(guidance.stepByStep.length >= 3);
    assert.ok(guidance.requiredSkills.length >= 3);
    assert.ok(guidance.evaluationCriteria.length >= 3);
  }

  const submitted = submitLearnerProjectWork({
    userId: "intern-files-check",
    learnerName: "Aarav Verma",
    learnerEmail: "aarav.verma@flowgrid.internal",
    projectSlug: DEFAULT_PROJECT_SLUG,
    customProjectTitle: "Chronos Atelier",
    githubUrl: "https://github.com/aarav/chronos-atelier",
    deploymentUrl: "https://chronos-atelier.vercel.app",
    technologiesUsed: ["React", "GSAP", "Spline"],
    supportingEvidence: "Attached mobile and desktop Lighthouse capture.",
    supportingFiles: [
      { name: "lighthouse-desktop.png", sizeBytes: 42000, mimeType: "image/png" },
      { name: "readme-notes.txt", sizeBytes: 1800, mimeType: "text/plain" },
    ],
    summary: "Implemented horology landing showcase with interactive 3D timepiece.",
    reflection: "Tested touch scrolling across devices.",
  });

  assert.equal(submitted.submission?.supportingFiles?.length, 2);
  assert.deepEqual(
    submitted.submission?.supportingFiles?.map((f) => f.name),
    ["lighthouse-desktop.png", "readme-notes.txt"],
  );
});
