import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  enrichedPathways,
  findPathwayByParam,
  findProjectBySlug,
  getNodesForPathway,
  learningNodes,
  learningProjects,
} from "../../lib/learning-graph";
import {
  addAdminCohort,
  getLearnerSnapshot,
  getMentorConsoleData,
  postMentorMessage,
  resetWorkspaceStoreForTest,
  reviewLearnerSubmission,
  setLearnerNodeState,
  submitLearnerProjectWork,
  toggleLearnerSavedItem,
} from "../../lib/learning-workspace-store";
import { DEFAULT_COURSE_SLUG, DEFAULT_PROJECT_SLUG } from "../../lib/courses/catalog";

describe("Flowgrid connected learning graph & capstone workspace", () => {
  it("exposes single Creative Web pathway, spatial nodes, and flagship website capstone project", () => {
    resetWorkspaceStoreForTest();

    assert.equal(enrichedPathways.length, 1);
    assert.equal(learningProjects.length, 1);
    assert.ok(learningNodes.length >= 6);

    const bySlug = findPathwayByParam(DEFAULT_COURSE_SLUG);
    const byNumber = findPathwayByParam("01");
    assert.equal(bySlug?.slug, DEFAULT_COURSE_SLUG);
    assert.equal(byNumber?.slug, DEFAULT_COURSE_SLUG);

    const nodes = getNodesForPathway(DEFAULT_COURSE_SLUG);
    assert.ok(nodes.some((n) => n.kind === "concept"));
    assert.ok(nodes.some((n) => n.kind === "project"));

    const capstone = findProjectBySlug(DEFAULT_PROJECT_SLUG);
    assert.ok(capstone);
    assert.ok(capstone.deliverables.length >= 3);
    assert.ok(capstone.relatedConceptIds.length >= 3);
  });

  it("tracks intern node completion evidence and saved items cleanly", () => {
    resetWorkspaceStoreForTest();
    const testUserId = "intern-node-evidence-01";

    const snap = setLearnerNodeState({
      userId: testUserId,
      nodeId: "cw-creative-direction",
      state: "completed",
    });

    assert.equal(snap.nodeStates["cw-creative-direction"], "completed");
    assert.ok(
      snap.evidence.some((e) => e.title.includes("Visual Direction & Design Systems")),
    );

    const saved = toggleLearnerSavedItem({
      userId: testUserId,
      itemKey: `project:${DEFAULT_PROJECT_SLUG}`,
    });
    assert.ok(saved.includes(`project:${DEFAULT_PROJECT_SLUG}`));
  });

  it("bridges Final Website submission -> under_review -> revision_required -> approved with deployment URL & tech stack", () => {
    resetWorkspaceStoreForTest();
    const internId = "intern-capstone-review-01";

    const submitted = submitLearnerProjectWork({
      userId: internId,
      learnerName: "Meera Krishnan",
      learnerEmail: "meera@flowgrid.internal",
      projectSlug: DEFAULT_PROJECT_SLUG,
      customProjectTitle: "Veloce Automotive Atelier",
      githubUrl: "https://github.com/meera/veloce-atelier",
      deploymentUrl: "https://veloce-atelier.vercel.app",
      presentationVideoUrl: "https://www.loom.com/share/demo123456",
      technologiesUsed: ["React", "GSAP", "Lenis", "Spline", "Tailwind CSS"],
      summary: "Built a 6-section interactive EV concept site with damped 3D configurator.",
      reflection: "Optimized GLB textures and tested 390px responsiveness.",
    });

    assert.ok(submitted.submission);
    assert.equal(submitted.submission.status, "submitted");
    assert.equal(submitted.submission.customProjectTitle, "Veloce Automotive Atelier");
    assert.equal(submitted.submission.deploymentUrl, "https://veloce-atelier.vercel.app");
    assert.deepEqual(submitted.submission.technologiesUsed, [
      "React",
      "GSAP",
      "Lenis",
      "Spline",
      "Tailwind CSS",
    ]);

    postMentorMessage({
      userId: internId,
      learnerName: "Meera Krishnan",
      projectSlug: DEFAULT_PROJECT_SLUG,
      nodeId: "cw-3d-spline-r3f",
      topic: "Spline viewport pointer damping",
      authorRole: "student",
      authorName: "Meera Krishnan",
      body: "Should mobile viewports fall back to a crisp static angle below 640px?",
    });

    const underReview = reviewLearnerSubmission({
      submissionId: submitted.submission.id,
      decision: "under_review",
      mentorFeedback: "Inspecting mobile frame rate and Vercel preview routes.",
      mentorName: "Gokul Raj",
    });
    assert.equal(underReview.submission?.status, "under_review");

    const needsWork = reviewLearnerSubmission({
      submissionId: submitted.submission.id,
      decision: "revision_required",
      mentorFeedback: "Tighten 390px hero vertical padding and add README screenshots.",
      mentorName: "Gokul Raj",
    });
    assert.equal(needsWork.submission?.status, "revision_required");

    const approved = reviewLearnerSubmission({
      submissionId: submitted.submission.id,
      decision: "approved",
      mentorFeedback: "Clean art direction, responsive 3D scene, and fast live Vercel URL.",
      mentorName: "Gokul Raj",
    });
    assert.equal(approved.submission?.status, "approved");

    const learnerSnap = getLearnerSnapshot(internId);
    assert.ok(
      learnerSnap.evidence.some((e) => e.kind === "mentor_approval"),
    );
  });

  it("supports admin cohort management in mentor console", () => {
    const cohort = addAdminCohort({
      name: "Flowgrid Creative Web Cohort Q1",
      pathwaySlug: DEFAULT_COURSE_SLUG,
      mentorName: "Gokul Raj",
      mentorEmail: "gokulrajmisox@gmail.com",
    });
    assert.equal(cohort.name, "Flowgrid Creative Web Cohort Q1");

    const mentorData = getMentorConsoleData();
    assert.ok(mentorData.cohorts.some((c) => c.id === cohort.id));
  });
});
