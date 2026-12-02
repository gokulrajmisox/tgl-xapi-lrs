import assert from "node:assert/strict";
import test from "node:test";
import { firebaseConfig } from "@/lib/firebase/config";
import {
  buildCourseCatalogPayload,
  buildReviewRecordPayload,
  buildSubmissionCreatePayload,
  buildSubmissionUpdatePayload,
  sanitizeFirestoreDocId,
  sanitizeFirestoreSlug,
} from "@/lib/firebase/firestore-sync";

test("firebaseConfig targets the provisioned Firestore Enterprise database", () => {
  assert.equal(
    firebaseConfig.firestoreDatabaseId,
    "ai-studio-tglxapilrs-636051bf-84ac-43ff-8aa2-35226f35b24d",
  );
  assert.equal(firebaseConfig.projectId, "tough-cinema-m61jg");
});

test("sanitizeFirestoreDocId and sanitizeFirestoreSlug match firestore.rules regex patterns", () => {
  const id = sanitizeFirestoreDocId("sub / weird! id @ 2026");
  assert.match(id, /^[a-zA-Z0-9_-]{1,128}$/);

  const slug = sanitizeFirestoreSlug("Creative Web & 3D!");
  assert.match(slug, /^[a-z0-9_-]{2,128}$/);
});

test("buildSubmissionCreatePayload obeys isValidSubmission and excludes mentor-only fields", () => {
  const built = buildSubmissionCreatePayload(
    {
      id: "sub_001",
      projectSlug: "build-award-worthy-website",
      githubUrl: "https://github.com/flowgrid/kanso-studio",
      deploymentUrl: "https://kanso-studio.vercel.app",
      summary: "Built a 6-section interactive architectural showcase with R3F and GSAP.",
      supportingFiles: Array.from({ length: 15 }, (_, idx) => ({
        name: `artifact-${idx}.pdf`,
        sizeBytes: 1024,
        mimeType: "application/pdf",
      })),
    },
    "uid_intern_1",
    "Maya Nair",
  );

  assert.ok(built);
  assert.equal(built.payload.status, "submitted");
  assert.equal(built.payload.userId, "uid_intern_1");
  assert.equal("mentorFeedback" in built.payload, false);
  assert.equal("reviewedAt" in built.payload, false);
  assert.ok(Array.isArray(built.payload.supportingFiles));
  assert.equal((built.payload.supportingFiles as unknown[]).length, 10);

  const update = buildSubmissionUpdatePayload({
    id: "sub_001",
    projectSlug: "build-award-worthy-website",
    githubUrl: "https://github.com/flowgrid/kanso-studio",
    summary: "Updated submission with improved mobile 390px responsiveness and README.",
  });
  assert.ok(update);
  assert.equal("userId" in update, false);
  assert.equal("submittedAt" in update, false);
});

test("buildReviewRecordPayload and buildCourseCatalogPayload clamp bounds cleanly for Flowgrid internal course", () => {
  const rev = buildReviewRecordPayload(
    {
      submissionId: "sub_001",
      studentUid: "uid_intern_1",
      projectSlug: "build-award-worthy-website",
      decision: "approved",
      mentorFeedback: "Clean architecture, 60fps GSAP scroll, and live Vercel deployment.",
      mentorName: "Flowgrid Mentor",
    },
    "uid_admin_1",
  );
  assert.ok(rev);
  assert.equal(rev.reviewPayload.decision, "approved");
  assert.equal(rev.notificationPayload.read, false);

  const underReview = buildReviewRecordPayload(
    {
      submissionId: "sub_001",
      studentUid: "uid_intern_1",
      projectSlug: "build-award-worthy-website",
      decision: "under_review",
      mentorFeedback: "Reviewing now",
      mentorName: "Flowgrid Mentor",
    },
    "uid_admin_1",
  );
  assert.equal(underReview, null);

  const course = buildCourseCatalogPayload({
    id: "course-creative-web-dev",
    slug: "creative-web-development",
    title: "Creative Web Development: From AI to Immersive Experiences",
    subtitle: "Flowgrid internal Creative Web Academy curriculum.",
    pricePaise: 0,
    isPublished: true,
  });
  assert.ok(course);
  assert.equal(course.payload.currency, "INR");
  assert.equal(course.payload.pricePaise, 0);
  assert.match(course.payload.slug, /^[a-z0-9_-]{2,128}$/);
});
