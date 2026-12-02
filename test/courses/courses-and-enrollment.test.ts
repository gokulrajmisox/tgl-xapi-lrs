import assert from "node:assert/strict";
import test from "node:test";
import { validateCoursePricePaise } from "../../lib/courses/pricing";
import { DEFAULT_COURSE_ID, DEFAULT_COURSE_SLUG } from "../../lib/courses/catalog";
import {
  completeLessonPracticalExercise,
  getCourseDetailForActor,
  listCoursesCatalog,
  resetCoursesStoreForTest,
  saveLessonVideoProgress,
  submitLessonQuiz,
  syncInternCourseAssignments,
  updateCourseLessonProgress,
} from "../../lib/courses/store";
import { GET as courseDetailGet } from "../../app/api/courses/[slug]/route";
import {
  createInternAccount,
  resetInternDirectoryForTest,
} from "../../lib/auth/intern-store";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
} from "../../lib/firebase/server";

test("Flowgrid internal curriculum enforces non-negative integer pricing (default 0)", () => {
  assert.equal(validateCoursePricePaise(0).valid, true);
  assert.equal(validateCoursePricePaise(-100).valid, false);
  assert.equal(validateCoursePricePaise(99.5).valid, false);
});

test("unassigned users see locked preview stripping protected materials and get HTTP 403 from /api/courses/[slug]", async () => {
  resetCoursesStoreForTest();
  resetInternDirectoryForTest({ disableDisk: true });

  const anonDetail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: null,
  });
  assert.ok(anonDetail);
  assert.equal(anonDetail.locked, true);
  assert.equal(anonDetail.enrolled, false);
  assert.equal(anonDetail.syllabusModules.length, 8);

  const serialized = JSON.stringify(anonDetail);
  assert.equal(serialized.includes("9TUzpQujYHA"), false);
  assert.equal(serialized.includes("noteSections"), false);

  // Progress mutation blocked before admin assigns course
  const blockedProgress = await updateCourseLessonProgress({
    userId: "intern-not-assigned",
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    status: "completed",
  });
  assert.equal(blockedProgress.statusCode, 403);
  assert.match(blockedProgress.error ?? "", /enrollment required/i);

  // HTTP API route returns 401 when unauthenticated and 403 when unassigned
  const unauthRes = await courseDetailGet(
    new Request(`http://localhost:3000/api/courses/${DEFAULT_COURSE_SLUG}`),
    { params: Promise.resolve({ slug: DEFAULT_COURSE_SLUG }) },
  );
  assert.equal(unauthRes.status, 401);

  const unassignedIntern = await createInternAccount({
    name: "Unassigned Intern",
    email: "unassigned@flowgrid.internal",
    password: "InternPassword#2026",
    assignedCourseIds: [],
  });
  assert.ok(unassignedIntern.intern);

  const unassignedCookie = createSignedSessionToken({
    uid: unassignedIntern.intern.id,
    email: unassignedIntern.intern.email,
    displayName: unassignedIntern.intern.name,
    avatarUrl: null,
    emailVerified: true,
    authProvider: "password",
    role: "student",
  });
  const forbiddenRes = await courseDetailGet(
    new Request(`http://localhost:3000/api/courses/${DEFAULT_COURSE_SLUG}`, {
      headers: { cookie: `${FIREBASE_SESSION_COOKIE_NAME}=${unassignedCookie}` },
    }),
    { params: Promise.resolve({ slug: DEFAULT_COURSE_SLUG }) },
  );
  assert.equal(forbiddenRes.status, 403);
});

test("admin assignment unlocks curriculum, enforces activity gating before lesson completion, and tracks video timestamps", async () => {
  resetCoursesStoreForTest();

  const internId = "intern-assigned-gating";
  await syncInternCourseAssignments({
    userId: internId,
    assignedCourseIds: [DEFAULT_COURSE_ID],
    isActive: true,
  });

  const unlocked = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: internId,
  });
  assert.ok(unlocked && !unlocked.locked);
  assert.equal(unlocked.enrolled, true);
  assert.equal(JSON.stringify(unlocked).includes("9TUzpQujYHA"), true);

  // Cannot mark lesson complete before practical exercise + quiz pass
  const blockedWithoutExercise = await updateCourseLessonProgress({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    status: "completed",
  });
  assert.equal(blockedWithoutExercise.statusCode, 400);
  assert.match(blockedWithoutExercise.error ?? "", /practical exercise/i);

  // Complete exercise, then still blocked until quiz or knowledge check passes
  await completeLessonPracticalExercise({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    completed: true,
  });

  const blockedWithoutQuiz = await updateCourseLessonProgress({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    status: "completed",
  });
  assert.equal(blockedWithoutQuiz.statusCode, 400);
  assert.match(blockedWithoutQuiz.error ?? "", /lesson quiz or knowledge check/i);

  // Pass lesson quiz -> lesson completion succeeds
  const quizRes = await submitLessonQuiz({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    answers: { "q-cw-1-1a": 1, "q-cw-1-1b": 1 },
  });
  assert.equal(quizRes.attempt?.passed, true);

  const completed = await updateCourseLessonProgress({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    status: "completed",
  });
  assert.equal(completed.summary?.completedLessonCount, 1);

  // Save & inspect video watch timestamp resume
  const vidRes = await saveLessonVideoProgress({
    userId: internId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    seconds: 342,
  });
  assert.equal(vidRes.videoProgressSeconds?.["les-cw-1-1"], 342);

  // Revoking assignment re-locks access
  await syncInternCourseAssignments({
    userId: internId,
    assignedCourseIds: [],
    isActive: true,
  });

  const revokedDetail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: internId,
  });
  assert.equal(revokedDetail?.locked, true);

  // Re-assign restores active access in catalog
  await syncInternCourseAssignments({
    userId: internId,
    assignedCourseIds: [DEFAULT_COURSE_ID],
    isActive: true,
  });
  const catalog = await listCoursesCatalog(internId);
  const courseCard = catalog.find((c) => c.slug === DEFAULT_COURSE_SLUG);
  assert.equal(courseCard?.enrolled, true);
});
