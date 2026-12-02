import test from "node:test";
import assert from "node:assert/strict";
import { buildLearningUniverseSnapshot } from "../../lib/learning/skills-universe";
import {
  DEFAULT_COURSE_ID,
  DEFAULT_COURSE_SLUG,
  DEFAULT_PROJECT_SLUG,
} from "../../lib/courses/catalog";
import {
  activateCourseEnrollment,
  completeLessonPracticalExercise,
  getCourseDetailForActor,
  listCoursesCatalog,
  resetCoursesStoreForTest,
  submitCourseQuiz,
  submitLessonKnowledgeCheck,
  submitModuleQuiz,
  updateCourseLessonProgress,
} from "../../lib/courses/store";
import {
  resetWorkspaceStoreForTest,
  reviewLearnerSubmission,
  submitLearnerProjectWork,
} from "../../lib/learning-workspace-store";
import { resetMemoryStoreForTest } from "../../lib/certifications/store";
import { publishAdminCourseDraft, upsertAdminLesson } from "../../lib/courses/admin-content";

test("assigning course without completing lessons keeps first skill in_progress at 0% and zero acquired", async () => {
  resetMemoryStoreForTest();
  resetCoursesStoreForTest();
  resetWorkspaceStoreForTest();

  const freshInternId = "intern-zero-progress-test";
  await activateCourseEnrollment({
    userId: freshInternId,
    courseId: DEFAULT_COURSE_ID,
    paymentId: "assign-test-1",
  });

  const courses = await listCoursesCatalog(freshInternId);
  const details = (
    await Promise.all(
      courses.map((c) => getCourseDetailForActor({ slug: c.slug, userId: freshInternId })),
    )
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));

  const snapshot = buildLearningUniverseSnapshot({
    courseDetails: details,
    submissions: [],
    internships: [],
    applications: [],
  });

  assert.equal(
    snapshot.metrics.skillsAcquiredCount,
    0,
    "Zero skills may be acquired purely from course assignment",
  );
  assert.equal(snapshot.metrics.lessonsCompletedCount, 0);

  const firstSkill = snapshot.nodes.find((n) => n.id === "skill-cw-awwwards");
  const secondSkill = snapshot.nodes.find((n) => n.id === "skill-cw-design-systems");
  assert.ok(firstSkill);
  assert.ok(secondSkill);
  assert.equal(firstSkill.status, "in_progress");
  assert.equal(firstSkill.progressPercent, 0);
  assert.equal(secondSkill.status, "locked");
});

test("completing lessons, exercises, quizzes, and approved capstone advances Creative Web skills", async () => {
  resetMemoryStoreForTest();
  resetCoursesStoreForTest();
  resetWorkspaceStoreForTest();

  const internId = "intern-skills-advancement";
  await activateCourseEnrollment({
    userId: internId,
    courseId: DEFAULT_COURSE_ID,
    paymentId: "assign-test-2",
  });

  const initialDetail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: internId,
  });
  assert.ok(initialDetail && !initialDetail.locked);

  // Complete all lessons, exercises, knowledge checks, and module quizzes across the entire course
  for (const mod of initialDetail.modules) {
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
        selectedIndex: les.knowledgeCheck ? 0 : 0,
      });
      // If index 0 wasn't the right one, try remaining indices safely via deterministic catalog lookup
      const checkAttempt = await updateCourseLessonProgress({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        lessonId: les.id,
        status: "completed",
      });
      if (checkAttempt.statusCode === 400) {
        for (let idx = 1; idx <= 3; idx += 1) {
          await submitLessonKnowledgeCheck({
            userId: internId,
            courseSlug: DEFAULT_COURSE_SLUG,
            lessonId: les.id,
            selectedIndex: idx,
          });
          const retry = await updateCourseLessonProgress({
            userId: internId,
            courseSlug: DEFAULT_COURSE_SLUG,
            lessonId: les.id,
            status: "completed",
          });
          if (!retry.statusCode) break;
        }
      }
    }
    if (mod.moduleQuiz) {
      // Final module quiz answers: index 0 passes every module quiz in Creative Web curriculum
      const modAnswers = Object.fromEntries(
        mod.moduleQuiz.questions.map((q) => [q.id, 0]),
      );
      await submitModuleQuiz({
        userId: internId,
        courseSlug: DEFAULT_COURSE_SLUG,
        moduleId: mod.id,
        answers: modAnswers,
      });
    }
  }

  // Pass final course assessment (correctIndex === 0 on all 4 final questions)
  const quizRes = await submitCourseQuiz({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    answers: {
      "q-cw-final-1": 0,
      "q-cw-final-2": 0,
      "q-cw-final-3": 0,
      "q-cw-final-4": 0,
    },
  });
  assert.equal(quizRes.attempt?.passed, true);

  // Submit & approve Final Capstone Project
  const submitted = submitLearnerProjectWork({
    userId: internId,
    learnerName: "Rohan Das",
    learnerEmail: "rohan.das@flowgrid.internal",
    projectSlug: DEFAULT_PROJECT_SLUG,
    customProjectTitle: "Kanso Architectural Studio",
    githubUrl: "https://github.com/flowgrid/kanso-studio",
    deploymentUrl: "https://kanso-studio.vercel.app",
    technologiesUsed: ["React", "GSAP", "Lenis", "React Three Fiber"],
    summary: "Built a 6-section interactive architectural showcase with 3D stone monolith hero.",
    reflection: "Tuned Draco compression and Lenis scroll smoothing.",
  });
  assert.ok(submitted.submission);

  const reviewed = reviewLearnerSubmission({
    submissionId: submitted.submission.id,
    mentorName: "Gokul Raj",
    decision: "approved",
    mentorFeedback: "Crisp typography, smooth 60fps scroll choreography, and responsive 3D.",
  });
  assert.equal(reviewed.submission?.status, "approved");

  const courses = await listCoursesCatalog(internId);
  const details = (
    await Promise.all(
      courses.map((c) => getCourseDetailForActor({ slug: c.slug, userId: internId })),
    )
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));

  const snap = buildLearningUniverseSnapshot({
    courseDetails: details,
    submissions: reviewed.submission ? [reviewed.submission] : [],
    internships: [],
    applications: [],
  });

  assert.equal(snap.nodes.find((n) => n.id === "skill-cw-awwwards")?.status, "acquired");
  assert.equal(snap.nodes.find((n) => n.id === "cap-cw-website")?.status, "acquired");
  assert.equal(snap.nodes.find((n) => n.id === "cap-cw-website")?.proficiencyLevel, "Mastered");
  assert.equal(snap.metrics.projectsApprovedCount, 1);
  assert.ok(snap.metrics.learningHoursCompleted > 0);
});

test("admin custom lesson skills appear dynamically in Skill Constellation once published", async () => {
  resetMemoryStoreForTest();
  resetCoursesStoreForTest();
  resetWorkspaceStoreForTest();

  const internId = "intern-custom-skill-test";
  await activateCourseEnrollment({
    userId: internId,
    courseId: DEFAULT_COURSE_ID,
    paymentId: "assign-custom-skill",
  });

  const adminRes = await upsertAdminLesson({
    courseId: DEFAULT_COURSE_ID,
    moduleId: "mod-cw-1",
    lessonId: "les-cw-1-1",
    title: "What Makes an Award-Winning Website & Awwwards Standards",
    lessonType: "video",
    durationLabel: "45 min",
    summary: "Critique SOTD layout pacing and art direction.",
    isDraft: false,
    skills: ["Spatial Pacing Choreography"],
  });
  assert.ok(!adminRes.error);

  const pubRes = await publishAdminCourseDraft(DEFAULT_COURSE_ID);
  assert.ok(!pubRes.error);

  const courses = await listCoursesCatalog(internId);
  const details = (
    await Promise.all(
      courses.map((c) => getCourseDetailForActor({ slug: c.slug, userId: internId })),
    )
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));

  const snap = buildLearningUniverseSnapshot({
    courseDetails: details,
    submissions: [],
    internships: [],
    applications: [],
  });

  const customNode = snap.nodes.find((n) => n.title === "Spatial Pacing Choreography");
  assert.ok(customNode, "Custom admin-mapped skill should appear in Skill Constellation");
});
