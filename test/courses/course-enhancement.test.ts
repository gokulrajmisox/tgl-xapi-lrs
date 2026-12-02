import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_COURSE_ID,
  DEFAULT_COURSE_SLUG,
  SEED_COURSES,
} from "../../lib/courses/catalog";
import {
  activateCourseEnrollment,
  completeLessonPracticalExercise,
  getCourseDetailForActor,
  listCoursesCatalog,
  recordLastVisitedLesson,
  resetCoursesStoreForTest,
  submitLessonKnowledgeCheck,
  submitModuleQuiz,
} from "../../lib/courses/store";
import {
  discardAdminCourseDraft,
  getAdminCourseStudioDetail,
  publishAdminCourseDraft,
  reorderAdminModules,
  updateAdminCourseCurriculumMeta,
  upsertAdminLesson,
} from "../../lib/courses/admin-content";

test("single Flowgrid Creative Web Development course meets 8-module, rubric, exercise, quiz, and verified-link standards", () => {
  assert.equal(SEED_COURSES.length, 1);

  const course = SEED_COURSES[0];
  assert.equal(course.id, DEFAULT_COURSE_ID);
  assert.equal(course.slug, DEFAULT_COURSE_SLUG);
  assert.equal(course.pricePaise, 0);
  assert.equal(course.modules.length, 8);
  assert.ok((course.prerequisites?.length ?? 0) >= 1);

  assert.ok(
    course.project.problemStatement && course.project.problemStatement.length > 20,
    "capstone project should define problemStatement",
  );
  assert.ok(
    course.project.useCase && course.project.useCase.length > 20,
    "capstone project should define useCase",
  );
  assert.ok(
    (course.project.technologies?.length ?? 0) >= 3,
    "capstone project should list >= 3 technologies",
  );
  const rubric = course.project.structuredRubric ?? [];
  assert.ok(rubric.length >= 3, "capstone project should have >= 3 rubric criteria");
  const weightTotal = rubric.reduce((sum, item) => sum + item.weightPercent, 0);
  assert.equal(weightTotal, 100, "structuredRubric weights should sum to 100%");

  const totalCourseLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  assert.ok(totalCourseLessons >= 32, "Creative Web curriculum should include >= 32 lessons");

  for (const mod of course.modules) {
    assert.ok(mod.lessons.length >= 4, `${mod.id} should have >= 4 lessons`);
    assert.ok(mod.moduleQuiz, `${mod.id} should include a moduleQuiz`);
    assert.ok(
      mod.moduleQuiz.questions.length >= 1,
      `${mod.id} moduleQuiz should have >= 1 question`,
    );
    for (const q of mod.moduleQuiz.questions) {
      assert.ok(
        q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `${mod.id} question ${q.id} has valid correctIndex`,
      );
      assert.ok(q.explanation.length > 10);
    }

    for (const les of mod.lessons) {
      assert.ok((les.learningObjectives?.length ?? 0) >= 2, `${les.id} learningObjectives`);
      assert.ok(les.noteSections.length >= 1, `${les.id} noteSections`);
      assert.ok(les.practicalExercise, `${les.id} should have practicalExercise`);
      assert.ok(les.practicalExercise.instructions.length >= 2);
      assert.ok((les.commonMistakes?.length ?? 0) >= 1, `${les.id} commonMistakes`);
      assert.ok(les.knowledgeCheck, `${les.id} should have knowledgeCheck`);
      assert.ok(
        les.knowledgeCheck.correctIndex >= 0 &&
          les.knowledgeCheck.correctIndex < les.knowledgeCheck.options.length,
      );
      assert.ok(les.resources.length >= 1, `${les.id} should include >= 1 verified resource`);
      for (const r of les.resources) {
        assert.match(r.url, /^https:\/\//);
        assert.ok(
          !r.url.includes("web.dev/articles/wcag-contrast"),
          `${les.id} must not reference removed 404 web.dev wcag-contrast URL`,
        );
      }
    }
  }
});

test("unassigned locked view strips protected notes, exercises, and quiz answers", async () => {
  resetCoursesStoreForTest();

  const locked = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId: "unassigned-intern-visitor",
  });
  assert.ok(locked);
  assert.equal(locked.locked, true);
  assert.ok(locked.course.prerequisites.length >= 1);

  const json = JSON.stringify(locked);
  assert.equal(json.includes("practicalExercise"), false);
  assert.equal(json.includes("knowledgeCheck"), false);
  assert.equal(json.includes("moduleQuiz"), false);
  assert.equal(json.includes("correctIndex"), false);
});

test("assigned intern resumes lastVisitedLessonId and tracks exercises, knowledge checks, and module quizzes", async () => {
  resetCoursesStoreForTest();

  const userId = "assigned-intern-1";
  await activateCourseEnrollment({
    userId,
    courseId: DEFAULT_COURSE_ID,
    paymentId: "flowgrid-assigned-001",
  });

  // 1. Unlocked payload never leaks quiz answer keys (correctIndex)
  const unlockedDetail = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId,
  });
  assert.ok(unlockedDetail && !unlockedDetail.locked);
  assert.equal(JSON.stringify(unlockedDetail).includes("correctIndex"), false);

  // 2. Unassigned user cannot mutate progress
  const unauthVisit = await recordLastVisitedLesson({
    userId: "stranger-999",
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
  });
  assert.equal(unauthVisit.statusCode, 403);

  // 3. Visit lesson persists lastVisitedLessonId
  const visited = await recordLastVisitedLesson({
    userId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-2",
  });
  assert.equal(visited.lastVisitedLessonId, "les-cw-1-2");

  const reloaded = await getCourseDetailForActor({
    slug: DEFAULT_COURSE_SLUG,
    userId,
  });
  assert.ok(reloaded && !reloaded.locked);
  assert.equal(reloaded.lastVisitedLessonId, "les-cw-1-2");

  // 4. Practical exercise completion updates summary counts
  const exRes = await completeLessonPracticalExercise({
    userId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: "les-cw-1-1",
    completed: true,
  });
  assert.ok(exRes.summary);
  assert.equal(exRes.summary.completedExerciseCount, 1);

  // 5. Knowledge check grades deterministically
  const seedCourse = SEED_COURSES[0];
  const firstLesson = seedCourse.modules[0].lessons[0];
  const expectedIdx = firstLesson.knowledgeCheck!.correctIndex;
  const kcRes = await submitLessonKnowledgeCheck({
    userId,
    courseSlug: DEFAULT_COURSE_SLUG,
    lessonId: firstLesson.id,
    selectedIndex: expectedIdx,
  });
  assert.equal(kcRes.result?.passed, true);

  // 6. Module checkpoint quiz grades & unlocks module quiz pass count
  const mod1 = seedCourse.modules[0];
  const answers = Object.fromEntries(
    mod1.moduleQuiz!.questions.map((q) => [q.id, q.correctIndex]),
  );
  const mqRes = await submitModuleQuiz({
    userId,
    courseSlug: DEFAULT_COURSE_SLUG,
    moduleId: mod1.id,
    answers,
  });
  assert.equal(mqRes.attempt?.passed, true);
  assert.equal(mqRes.attempt?.scorePercent, 100);
  assert.equal(mqRes.summary?.passedModuleQuizCount, 1);

  const catalog = await listCoursesCatalog(userId);
  const card = catalog.find((c) => c.slug === DEFAULT_COURSE_SLUG);
  assert.equal(card?.lastVisitedLessonId, "les-cw-1-1");
  assert.equal(card?.completedExerciseCount, 1);
  assert.equal(card?.passedModuleQuizCount, 1);
});

test("admin course studio isolates draft edits from interns until published and allows preview", async () => {
  resetCoursesStoreForTest();

  const courseId = DEFAULT_COURSE_ID;
  const slug = DEFAULT_COURSE_SLUG;
  const internId = "draft-test-intern";
  await activateCourseEnrollment({
    userId: internId,
    courseId,
    paymentId: "flowgrid-assigned-draft",
  });

  const beforeStudio = await getAdminCourseStudioDetail(courseId);
  assert.ok(beforeStudio);
  const firstModId = beforeStudio.editableModules[0].id;

  // Stage a draft lesson
  const added = await upsertAdminLesson({
    courseId,
    moduleId: firstModId,
    title: "Staged Draft Motion Timing Lab",
    lessonType: "note",
    durationLabel: "15 min read",
    summary: "Experimental timing curve lesson kept in draft mode before publish.",
    isDraft: true,
    noteHeading: "Editorial Easing",
    noteBody: "Tune spring damping ratios for zero overshoot.",
  });
  assert.ok(added.lessonId);

  // Assigned intern MUST NOT see draft lesson yet
  const internViewBefore = await getCourseDetailForActor({
    slug,
    userId: internId,
  });
  assert.ok(internViewBefore && !internViewBefore.locked);
  const internLessonIdsBefore = internViewBefore.modules.flatMap((m) =>
    m.lessons.map((l) => l.id),
  );
  assert.equal(internLessonIdsBefore.includes(added.lessonId!), false);

  // Admin "Preview as Intern" DOES see the draft lesson
  const adminPreview = await getCourseDetailForActor({
    slug,
    userId: "flowgrid-admin-preview",
    bypassLockForAdmin: true,
    previewDraft: true,
  });
  assert.ok(adminPreview && !adminPreview.locked);
  const previewLessonIds = adminPreview.modules.flatMap((m) => m.lessons.map((l) => l.id));
  assert.equal(previewLessonIds.includes(added.lessonId!), true);

  // Reorder module stays in draft only
  const reordered = await reorderAdminModules({
    courseId,
    moduleId: firstModId,
    direction: "down",
  });
  assert.equal(reordered.studio?.editableModules[1].id, firstModId);

  // Discard draft restores clean live state cleanly
  const discarded = await discardAdminCourseDraft(courseId);
  assert.equal(discarded.studio?.course.contentStatus, "published");
  assert.equal(discarded.studio?.editableModules[0].id, firstModId);

  // Test updateAdminCourseCurriculumMeta & publish cycle on clean metadata
  const updatedMeta = await updateAdminCourseCurriculumMeta({
    courseId,
    prerequisites: [
      ...(beforeStudio.course.prerequisites ?? []),
      "Familiarity with Vite and Vercel previews",
    ],
  });
  assert.ok(
    updatedMeta.studio?.course.prerequisites?.includes(
      "Familiarity with Vite and Vercel previews",
    ),
  );
  const published = await publishAdminCourseDraft(courseId);
  assert.equal(published.studio?.course.contentStatus, "published");
});
