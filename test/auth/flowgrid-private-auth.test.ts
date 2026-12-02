import assert from "node:assert/strict";
import test from "node:test";
import {
  claimAdminInitialPassword,
  createInternAccount,
  isAuthorizedFlowgridEmail,
  needsAdminInitialSetup,
  resetInternDirectoryForTest,
  resetInternPasswordByAdmin,
  updateInternAssignedCourses,
  updateInternStatus,
  verifyFlowgridCredentials,
} from "../../lib/auth/intern-store";
import { PRIMARY_ADMIN_EMAIL, isPrivilegedStaffEmail } from "../../lib/auth/access";
import { sanitizeRedirectPath } from "../../lib/auth/redirects";
import { POST as loginPost } from "../../app/api/auth/login/route";
import { POST as changePasswordPost } from "../../app/api/auth/change-password/route";
import { GET as setupAdminGet, POST as setupAdminPost } from "../../app/api/auth/setup-admin/route";
import { POST as createOrderPost } from "../../app/api/create-order/route";
import { POST as adminInternsPost } from "../../app/api/admin/interns/route";
import { resetCoursesStoreForTest } from "../../lib/courses/store";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
} from "../../lib/firebase/server";

test("private intern account lifecycle: admin creation, initial password change, deactivation lock, and course assignment", async () => {
  resetInternDirectoryForTest({ disableDisk: true });
  resetCoursesStoreForTest();

  const tempPass = "TempIntern#2026";
  const permanentPass = "PermanentCraft#99";

  // 1. Unknown/public email is denied by default (no public self-signup)
  const unknownCheck = isAuthorizedFlowgridEmail("stranger@public.com");
  assert.equal(unknownCheck.authorized, false);
  assert.match(unknownCheck.reason ?? "", /authorized Flowgrid interns/i);

  // 2. Admin provisions intern with assigned course
  const created = await createInternAccount({
    name: "Anika Sen",
    email: "anika.sen@flowgrid.internal",
    password: tempPass,
    cohort: "Studio Cohort A",
    assignedCourseIds: ["course-creative-web-dev"],
  });
  assert.ok(created.intern);
  assert.equal(created.intern.mustChangePassword, true);
  assert.equal(created.intern.status, "active");

  // Duplicate email rejected with 409
  const duplicate = await createInternAccount({
    name: "Anika Duplicate",
    email: "anika.sen@flowgrid.internal",
    password: tempPass,
  });
  assert.equal(duplicate.statusCode, 409);

  // 3. Initial login sets mustChangePassword=true and redirects to /auth/change-password
  const initialLoginRes = await loginPost(
    new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "anika.sen@flowgrid.internal",
        password: tempPass,
      }),
    }),
  );
  assert.equal(initialLoginRes.status, 200);
  const loginPayload = (await initialLoginRes.json()) as {
    authenticated: boolean;
    mustChangePassword: boolean;
    redirectTo: string;
  };
  assert.equal(loginPayload.authenticated, true);
  assert.equal(loginPayload.mustChangePassword, true);
  assert.equal(loginPayload.redirectTo, "/auth/change-password");

  const sessionCookieHeader = initialLoginRes.headers.get("set-cookie") ?? "";
  assert.match(sessionCookieHeader, /tgl_fb_session=/);
  const cookieValue = sessionCookieHeader.split(";")[0];

  // 4. Changing password clears mustChangePassword and redirects to /learn
  const changeRes = await changePasswordPost(
    new Request("http://localhost:3000/api/auth/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: cookieValue,
      },
      body: JSON.stringify({
        currentPassword: tempPass,
        newPassword: permanentPass,
      }),
    }),
  );
  assert.equal(changeRes.status, 200);
  const changePayload = (await changeRes.json()) as {
    updated: boolean;
    mustChangePassword: boolean;
    redirectTo: string;
  };
  assert.equal(changePayload.updated, true);
  assert.equal(changePayload.mustChangePassword, false);
  assert.equal(changePayload.redirectTo, "/learn");

  // Old password now fails; new password logs directly into /learn
  const staleCred = await verifyFlowgridCredentials({
    email: "anika.sen@flowgrid.internal",
    password: tempPass,
  });
  assert.equal(staleCred.ok, false);

  const freshCred = await verifyFlowgridCredentials({
    email: "anika.sen@flowgrid.internal",
    password: permanentPass,
  });
  assert.equal(freshCred.ok, true);
  if (freshCred.ok) {
    assert.equal(freshCred.actor.mustChangePassword, false);
  }

  // 5. Updating course assignment and deactivating intern enforces lock immediately
  const reassigned = await updateInternAssignedCourses(created.intern.id, []);
  assert.deepEqual(reassigned.intern?.assignedCourseIds, []);

  const deactivated = await updateInternStatus(created.intern.id, "inactive");
  assert.equal(deactivated.intern?.status, "inactive");

  const lockedCred = await verifyFlowgridCredentials({
    email: "anika.sen@flowgrid.internal",
    password: permanentPass,
  });
  assert.equal(lockedCred.ok, false);
  if (!lockedCred.ok) {
    assert.equal(lockedCred.status, 403);
    assert.match(lockedCred.error, /deactivated/i);
  }

  // Reactivate and admin reset sets mustChangePassword back to true
  await updateInternStatus(created.intern.id, "active");
  const resetRes = await resetInternPasswordByAdmin(created.intern.id, "ResetTemp#77");
  assert.equal(resetRes.intern?.mustChangePassword, true);
});

test("first-run administrator setup works cleanly without hardcoded fallback credentials", async () => {
  const prevEnv = process.env.ADMIN_INITIAL_PASSWORD;
  delete process.env.ADMIN_INITIAL_PASSWORD;
  resetInternDirectoryForTest({ disableDisk: true });

  try {
    // Setup is needed initially when env var is absent
    const getBefore = await setupAdminGet();
    const beforeBody = (await getBefore.json()) as { needsAdminSetup: boolean };
    assert.equal(beforeBody.needsAdminSetup, true);
    assert.equal(needsAdminInitialSetup(), true);

    // Non-admin email cannot claim initial admin setup
    const nonAdminClaim = await claimAdminInitialPassword({
      email: "intern@flowgrid.internal",
      password: "SyntheticAdminPass!99",
    });
    assert.equal(nonAdminClaim.ok, false);
    if (!nonAdminClaim.ok) {
      assert.equal(nonAdminClaim.status, 403);
    }

    // Valid primary admin claim succeeds via HTTP route
    const setupRes = await setupAdminPost(
      new Request("http://localhost:3000/api/auth/setup-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: PRIMARY_ADMIN_EMAIL,
          password: "FlowgridAdmin#Setup2026",
          name: "Gokul Raj",
        }),
      }),
    );
    assert.equal(setupRes.status, 201);
    const setupPayload = (await setupRes.json()) as {
      configured: boolean;
      redirectTo: string;
      user: { email: string; role: string };
    };
    assert.equal(setupPayload.configured, true);
    assert.equal(setupPayload.redirectTo, "/admin");
    assert.equal(setupPayload.user.role, "admin");
    assert.equal(needsAdminInitialSetup(), false);

    // Second setup attempt is rejected with 409
    const secondClaim = await claimAdminInitialPassword({
      email: PRIMARY_ADMIN_EMAIL,
      password: "AnotherPassword#2026",
    });
    assert.equal(secondClaim.ok, false);
    if (!secondClaim.ok) {
      assert.equal(secondClaim.status, 409);
    }
  } finally {
    if (prevEnv !== undefined) {
      process.env.ADMIN_INITIAL_PASSWORD = prevEnv;
    } else {
      delete process.env.ADMIN_INITIAL_PASSWORD;
    }
  }
});

test("redirect sanitization, allowlisted staff check, non-admin intern creation block, and retired payment route", async () => {
  assert.equal(isPrivilegedStaffEmail(PRIMARY_ADMIN_EMAIL), true);
  assert.equal(isPrivilegedStaffEmail("random@example.com"), false);

  assert.equal(sanitizeRedirectPath("/courses/creative-web-development"), "/courses/creative-web-development");
  assert.equal(sanitizeRedirectPath("https://evil.example/phish"), "/learn");
  assert.equal(sanitizeRedirectPath("//evil.example"), "/learn");
  assert.equal(sanitizeRedirectPath("/auth/login"), "/learn");

  // Retired self-checkout returns 403
  const retiredOrder = await createOrderPost();
  assert.equal(retiredOrder.status, 403);

  // Regular intern cannot create new interns via POST /api/admin/interns
  resetInternDirectoryForTest({ disableDisk: true });
  const regularIntern = await createInternAccount({
    name: "Intern User",
    email: "intern@flowgrid.internal",
    password: "InternPassword#2026",
  });
  assert.ok(regularIntern.intern);

  const internCookie = createSignedSessionToken({
    uid: regularIntern.intern.id,
    email: regularIntern.intern.email,
    displayName: regularIntern.intern.name,
    avatarUrl: null,
    emailVerified: true,
    authProvider: "password",
    role: "student",
  });
  const forbiddenCreate = await adminInternsPost(
    new Request("http://localhost:3000/api/admin/interns", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: `${FIREBASE_SESSION_COOKIE_NAME}=${internCookie}`,
      },
      body: JSON.stringify({
        name: "Unauthorized Intern",
        email: "unauth@flowgrid.internal",
        password: "Password!234",
      }),
    }),
  );
  assert.equal(forbiddenCreate.status, 403);
});
