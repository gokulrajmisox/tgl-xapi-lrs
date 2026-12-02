import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { FieldValue } from "firebase-admin/firestore";
import { isPrivilegedStaffEmail, PRIMARY_ADMIN_EMAIL } from "@/lib/auth/access";
import {
  getAdminAuth,
  getAdminFirestore,
  isFirebaseAdminConfigured,
  isFirestoreConfigured,
  type VerifiedFirebaseActor,
} from "@/lib/firebase/server";

export type InternAccountStatus = "active" | "inactive";

export type InternAccountRecord = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "intern";
  status: InternAccountStatus;
  mustChangePassword: boolean;
  assignedCourseIds: string[];
  cohort: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
};

export type PublicInternAccount = Omit<InternAccountRecord, "passwordHash">;

type AdminCredentialRecord = {
  email: string;
  name: string;
  passwordHash: string;
  mustChangePassword: boolean;
  updatedAt: string;
};

type PersistedDirectoryState = {
  adminCredentials: Record<string, AdminCredentialRecord>;
  interns: InternAccountRecord[];
};

const STATE_DIR = path.resolve(process.cwd(), ".flowgrid-state");
const STATE_FILE = path.resolve(STATE_DIR, "intern-directory.json");

const globalDirectory = globalThis as unknown as {
  __fgDirectoryState?: PersistedDirectoryState;
  __fgDirectoryMtimeMs?: number;
  __fgDisableDiskPersistenceForTest?: boolean;
};

function canUseDiskPersistence(): boolean {
  return !globalDirectory.__fgDisableDiskPersistenceForTest && process.env.NODE_ENV !== "test";
}

function loadStateFromDisk(): { state: PersistedDirectoryState; mtimeMs: number } | null {
  if (!canUseDiskPersistence()) return null;
  try {
    if (!existsSync(STATE_FILE)) return null;
    const stats = statSync(STATE_FILE);
    const raw = readFileSync(STATE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<PersistedDirectoryState>;
    return {
      state: {
        adminCredentials: parsed.adminCredentials ?? {},
        interns: Array.isArray(parsed.interns) ? parsed.interns : [],
      },
      mtimeMs: stats.mtimeMs,
    };
  } catch {
    return null;
  }
}

function saveStateToDisk(state: PersistedDirectoryState): void {
  if (!canUseDiskPersistence()) return;
  try {
    if (!existsSync(STATE_DIR)) {
      mkdirSync(STATE_DIR, { recursive: true });
    }
    const resolved = path.resolve(STATE_FILE);
    if (!resolved.startsWith(STATE_DIR + path.sep)) {
      return;
    }
    writeFileSync(resolved, JSON.stringify(state, null, 2), { encoding: "utf8", mode: 0o600 });
    globalDirectory.__fgDirectoryMtimeMs = statSync(resolved).mtimeMs;
  } catch {
    // Non-fatal in read-only filesystem environments
  }
}

function getDirectoryState(): PersistedDirectoryState {
  if (canUseDiskPersistence() && existsSync(STATE_FILE)) {
    try {
      const mtimeMs = statSync(STATE_FILE).mtimeMs;
      if (
        !globalDirectory.__fgDirectoryState ||
        globalDirectory.__fgDirectoryMtimeMs !== mtimeMs
      ) {
        const loaded = loadStateFromDisk();
        if (loaded) {
          globalDirectory.__fgDirectoryState = loaded.state;
          globalDirectory.__fgDirectoryMtimeMs = loaded.mtimeMs;
        }
      }
    } catch {
      // Fallback to in-memory copy
    }
  }
  if (!globalDirectory.__fgDirectoryState) {
    const loaded = loadStateFromDisk();
    globalDirectory.__fgDirectoryState = loaded?.state ?? {
      adminCredentials: {},
      interns: [],
    };
    globalDirectory.__fgDirectoryMtimeMs = loaded?.mtimeMs ?? 0;
  }
  return globalDirectory.__fgDirectoryState;
}

export function resetInternDirectoryForTest(options?: { disableDisk?: boolean }): void {
  if (options?.disableDisk !== undefined) {
    globalDirectory.__fgDisableDiskPersistenceForTest = options.disableDisk;
  }
  globalDirectory.__fgDirectoryState = {
    adminCredentials: {},
    interns: [],
  };
  globalDirectory.__fgDirectoryMtimeMs = 0;
}

export function hashPasswordScrypt(plainPassword: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordScrypt(plainPassword: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = scryptSync(plainPassword, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

function toPublicIntern(record: InternAccountRecord): PublicInternAccount {
  const { passwordHash: _omit, ...rest } = record;
  void _omit;
  return {
    ...rest,
    assignedCourseIds: [...record.assignedCourseIds],
  };
}

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function getAdminInitialEnvPassword(): string {
  return process.env.ADMIN_INITIAL_PASSWORD?.trim() ?? "";
}

export function needsAdminInitialSetup(): boolean {
  const state = getDirectoryState();
  const hasSavedPrimaryAdmin = Boolean(state.adminCredentials[PRIMARY_ADMIN_EMAIL]?.passwordHash);
  if (hasSavedPrimaryAdmin) return false;
  if (getAdminInitialEnvPassword().length >= 8) return false;
  return true;
}

export async function claimAdminInitialPassword(params: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ ok: true; actor: VerifiedFirebaseActor } | { ok: false; error: string; status: number }> {
  const email = normalizeEmail(params.email);
  if (!isPrivilegedStaffEmail(email)) {
    return {
      ok: false,
      error: "Initial setup is restricted to the designated Flowgrid administrator account.",
      status: 403,
    };
  }
  if (!needsAdminInitialSetup()) {
    return {
      ok: false,
      error: "Administrator setup has already been completed. Sign in with your credentials.",
      status: 409,
    };
  }
  if (params.password.length < 8) {
    return {
      ok: false,
      error: "Administrator password must be at least 8 characters.",
      status: 400,
    };
  }

  const now = new Date().toISOString();
  const state = getDirectoryState();
  const displayName = params.name?.trim() || "Flowgrid Administrator";
  state.adminCredentials[email] = {
    email,
    name: displayName,
    passwordHash: hashPasswordScrypt(params.password),
    mustChangePassword: false,
    updatedAt: now,
  };
  saveStateToDisk(state);

  if (isFirestoreConfigured()) {
    const db = getAdminFirestore();
    if (db) {
      await db
        .collection("settings")
        .doc(`flowgrid_admin_${email.replace(/[^a-z0-9]/g, "_")}`)
        .set(
          {
            ...state.adminCredentials[email],
            updatedAtServer: FieldValue.serverTimestamp(),
          },
          { merge: true },
        )
        .catch(() => {});
    }
  }

  return {
    ok: true,
    actor: {
      uid: `admin-${createHash("sha256").update(email).digest("hex").slice(0, 16)}`,
      email,
      displayName,
      avatarUrl: null,
      emailVerified: true,
      authProvider: "password",
      role: "admin",
      mustChangePassword: false,
      status: "active",
    },
  };
}

export async function listInternAccounts(): Promise<PublicInternAccount[]> {
  const state = getDirectoryState();
  return state.interns.map(toPublicIntern);
}

export function getInternById(internId: string): PublicInternAccount | null {
  const match = getDirectoryState().interns.find((item) => item.id === internId);
  return match ? toPublicIntern(match) : null;
}

export function getInternByEmail(email: string): PublicInternAccount | null {
  const normalized = normalizeEmail(email);
  const match = getDirectoryState().interns.find((item) => item.email === normalized);
  return match ? toPublicIntern(match) : null;
}

export function isAuthorizedFlowgridEmail(email: string | null | undefined): {
  authorized: boolean;
  reason?: string;
  role: "admin" | "student";
  status: InternAccountStatus;
  mustChangePassword: boolean;
  internId?: string;
  displayName?: string;
} {
  const normalized = normalizeEmail(email ?? "");
  if (!normalized) {
    return { authorized: false, reason: "Missing email address.", role: "student", status: "inactive", mustChangePassword: false };
  }

  if (isPrivilegedStaffEmail(normalized)) {
    const adminCred = getDirectoryState().adminCredentials[normalized];
    return {
      authorized: true,
      role: "admin",
      status: "active",
      mustChangePassword: Boolean(adminCred?.mustChangePassword),
      displayName: adminCred?.name || "Flowgrid Administrator",
    };
  }

  const intern = getDirectoryState().interns.find((item) => item.email === normalized);
  if (!intern) {
    return {
      authorized: false,
      reason: "Access restricted to authorized Flowgrid interns. Contact your administrator.",
      role: "student",
      status: "inactive",
      mustChangePassword: false,
    };
  }

  if (intern.status !== "active") {
    return {
      authorized: false,
      reason: "Your Flowgrid intern account has been deactivated. Contact your administrator.",
      role: "student",
      status: "inactive",
      mustChangePassword: false,
      internId: intern.id,
      displayName: intern.name,
    };
  }

  return {
    authorized: true,
    role: "student",
    status: "active",
    mustChangePassword: intern.mustChangePassword,
    internId: intern.id,
    displayName: intern.name,
  };
}

async function syncInternToFirestore(record: InternAccountRecord): Promise<void> {
  if (!isFirestoreConfigured()) return;
  try {
    const db = getAdminFirestore();
    if (!db) return;
    await db
      .collection("intern_accounts")
      .doc(record.id)
      .set(
        {
          id: record.id,
          name: record.name,
          email: record.email,
          role: record.role,
          status: record.status,
          mustChangePassword: record.mustChangePassword,
          assignedCourseIds: record.assignedCourseIds,
          cohort: record.cohort,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
          lastLoginAt: record.lastLoginAt,
        },
        { merge: true },
      );
  } catch {
    // Non-fatal mirror
  }
}

export async function createInternAccount(params: {
  name: string;
  email: string;
  password: string;
  cohort?: string;
  assignedCourseIds?: string[];
}): Promise<{ intern?: PublicInternAccount; error?: string; statusCode?: number }> {
  const name = params.name.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(params.email);
  const cohort = params.cohort?.trim() || "Flowgrid Engineering Cohort";

  if (name.length < 2) {
    return { error: "Intern full name must be at least 2 characters.", statusCode: 400 };
  }
  if (!email.includes("@")) {
    return { error: "Provide a valid intern email address.", statusCode: 400 };
  }
  if (isPrivilegedStaffEmail(email)) {
    return { error: "Administrator email cannot be registered as an intern.", statusCode: 400 };
  }
  if (params.password.length < 8) {
    return { error: "Initial password must be at least 8 characters.", statusCode: 400 };
  }

  const state = getDirectoryState();
  if (state.interns.some((item) => item.email === email)) {
    return { error: "An intern account with this email already exists.", statusCode: 409 };
  }

  let uid = `intern-${randomUUID().slice(0, 12)}`;
  if (isFirebaseAdminConfigured()) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      try {
        const createdFb = await adminAuth.createUser({
          email,
          password: params.password,
          displayName: name,
          emailVerified: true,
        });
        uid = createdFb.uid;
      } catch {
        // Proceed cleanly with deterministic Flowgrid account UID
      }
    }
  }

  const now = new Date().toISOString();
  const uniqueCourses = Array.from(new Set(params.assignedCourseIds ?? []));
  const record: InternAccountRecord = {
    id: uid,
    name,
    email,
    passwordHash: hashPasswordScrypt(params.password),
    role: "intern",
    status: "active",
    mustChangePassword: true,
    assignedCourseIds: uniqueCourses,
    cohort,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };

  state.interns.unshift(record);
  saveStateToDisk(state);
  await syncInternToFirestore(record);

  return { intern: toPublicIntern(record) };
}

export async function updateInternStatus(
  internId: string,
  status: InternAccountStatus,
): Promise<{ intern?: PublicInternAccount; error?: string }> {
  const state = getDirectoryState();
  const intern = state.interns.find((item) => item.id === internId);
  if (!intern) return { error: "Intern account not found." };

  intern.status = status;
  intern.updatedAt = new Date().toISOString();
  saveStateToDisk(state);
  await syncInternToFirestore(intern);

  if (isFirebaseAdminConfigured()) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      await adminAuth.updateUser(intern.id, { disabled: status === "inactive" }).catch(() => {});
    }
  }

  return { intern: toPublicIntern(intern) };
}

export async function updateInternAssignedCourses(
  internId: string,
  courseIds: string[],
): Promise<{ intern?: PublicInternAccount; error?: string }> {
  const state = getDirectoryState();
  const intern = state.interns.find((item) => item.id === internId);
  if (!intern) return { error: "Intern account not found." };

  intern.assignedCourseIds = Array.from(new Set(courseIds.map((c) => c.trim()).filter(Boolean)));
  intern.updatedAt = new Date().toISOString();
  saveStateToDisk(state);
  await syncInternToFirestore(intern);

  return { intern: toPublicIntern(intern) };
}

export async function resetInternPasswordByAdmin(
  internId: string,
  newPassword: string,
): Promise<{ intern?: PublicInternAccount; error?: string }> {
  if (newPassword.length < 8) {
    return { error: "Temporary password must be at least 8 characters." };
  }
  const state = getDirectoryState();
  const intern = state.interns.find((item) => item.id === internId);
  if (!intern) return { error: "Intern account not found." };

  intern.passwordHash = hashPasswordScrypt(newPassword);
  intern.mustChangePassword = true;
  intern.updatedAt = new Date().toISOString();
  saveStateToDisk(state);
  await syncInternToFirestore(intern);

  if (isFirebaseAdminConfigured()) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      await adminAuth.updateUser(intern.id, { password: newPassword }).catch(() => {});
    }
  }

  return { intern: toPublicIntern(intern) };
}

export async function verifyFlowgridCredentials(params: {
  email: string;
  password: string;
}): Promise<
  | { ok: true; actor: VerifiedFirebaseActor }
  | { ok: false; error: string; status: number }
> {
  const email = normalizeEmail(params.email);
  const password = params.password;
  if (!email || !password) {
    return { ok: false, error: "Email and password are required.", status: 400 };
  }

  const state = getDirectoryState();

  if (isPrivilegedStaffEmail(email)) {
    const storedAdmin = state.adminCredentials[email];
    const adminUid = `admin-${createHash("sha256").update(email).digest("hex").slice(0, 16)}`;

    if (storedAdmin?.passwordHash) {
      if (!verifyPasswordScrypt(password, storedAdmin.passwordHash)) {
        return { ok: false, error: "Invalid email or password.", status: 401 };
      }
      return {
        ok: true,
        actor: {
          uid: adminUid,
          email,
          displayName: storedAdmin.name || "Flowgrid Administrator",
          avatarUrl: null,
          emailVerified: true,
          authProvider: "password",
          role: "admin",
          mustChangePassword: storedAdmin.mustChangePassword,
          status: "active",
        },
      };
    }

    const envInitialPassword = getAdminInitialEnvPassword();
    if (envInitialPassword && timingSafeCompareStrings(password, envInitialPassword)) {
      return {
        ok: true,
        actor: {
          uid: adminUid,
          email,
          displayName: "Flowgrid Administrator",
          avatarUrl: null,
          emailVerified: true,
          authProvider: "password",
          role: "admin",
          mustChangePassword: true,
          status: "active",
        },
      };
    }

    if (!envInitialPassword && email === PRIMARY_ADMIN_EMAIL) {
      return {
        ok: false,
        error: "Administrator initial password is not configured yet. Complete first-run admin setup below.",
        status: 401,
      };
    }

    return { ok: false, error: "Invalid email or password.", status: 401 };
  }

  const intern = state.interns.find((item) => item.email === email);
  if (!intern) {
    return { ok: false, error: "Invalid email or password.", status: 401 };
  }

  if (intern.status !== "active") {
    return {
      ok: false,
      error: "Your Flowgrid intern account has been deactivated. Contact your administrator.",
      status: 403,
    };
  }

  if (!verifyPasswordScrypt(password, intern.passwordHash)) {
    return { ok: false, error: "Invalid email or password.", status: 401 };
  }

  intern.lastLoginAt = new Date().toISOString();
  intern.updatedAt = intern.lastLoginAt;
  saveStateToDisk(state);
  await syncInternToFirestore(intern);

  return {
    ok: true,
    actor: {
      uid: intern.id,
      email: intern.email,
      displayName: intern.name,
      avatarUrl: null,
      emailVerified: true,
      authProvider: "password",
      role: "student",
      mustChangePassword: intern.mustChangePassword,
      status: "active",
    },
  };
}

export async function changeFlowgridPassword(params: {
  actor: VerifiedFirebaseActor;
  currentPassword: string;
  newPassword: string;
}): Promise<
  | { ok: true; actor: VerifiedFirebaseActor }
  | { ok: false; error: string; status: number }
> {
  if (params.newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters.", status: 400 };
  }
  if (params.newPassword === params.currentPassword) {
    return {
      ok: false,
      error: "Choose a new password that differs from your current password.",
      status: 400,
    };
  }

  const verification = await verifyFlowgridCredentials({
    email: params.actor.email,
    password: params.currentPassword,
  });
  if (!verification.ok) {
    return {
      ok: false,
      error: "Current password is incorrect.",
      status: verification.status === 403 ? 403 : 400,
    };
  }

  const email = normalizeEmail(params.actor.email);
  const state = getDirectoryState();
  const now = new Date().toISOString();

  if (isPrivilegedStaffEmail(email)) {
    state.adminCredentials[email] = {
      email,
      name: params.actor.displayName || "Flowgrid Administrator",
      passwordHash: hashPasswordScrypt(params.newPassword),
      mustChangePassword: false,
      updatedAt: now,
    };
    saveStateToDisk(state);
    if (isFirestoreConfigured()) {
      const db = getAdminFirestore();
      if (db) {
        await db
          .collection("settings")
          .doc(`flowgrid_admin_${email.replace(/[^a-z0-9]/g, "_")}`)
          .set(
            {
              ...state.adminCredentials[email],
              updatedAtServer: FieldValue.serverTimestamp(),
            },
            { merge: true },
          )
          .catch(() => {});
      }
    }
    return {
      ok: true,
      actor: {
        ...params.actor,
        mustChangePassword: false,
        status: "active",
      },
    };
  }

  const intern = state.interns.find((item) => item.email === email || item.id === params.actor.uid);
  if (!intern || intern.status !== "active") {
    return { ok: false, error: "Active intern account not found.", status: 403 };
  }

  intern.passwordHash = hashPasswordScrypt(params.newPassword);
  intern.mustChangePassword = false;
  intern.updatedAt = now;
  saveStateToDisk(state);
  await syncInternToFirestore(intern);

  if (isFirebaseAdminConfigured()) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      await adminAuth.updateUser(intern.id, { password: params.newPassword }).catch(() => {});
    }
  }

  return {
    ok: true,
    actor: {
      ...params.actor,
      mustChangePassword: false,
      status: "active",
    },
  };
}
