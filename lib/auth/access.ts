export const PRIMARY_ADMIN_EMAIL = "gokulrajmisox@gmail.com";

const PRIVILEGED_STAFF_EMAILS = new Set([
  PRIMARY_ADMIN_EMAIL,
  "gokulrajmathsmaths@gmail.com",
]);

/**
 * Administrator access is restricted strictly to this server-side allowlist.
 * Callers must pass a server-verified email address.
 */
export function isPrivilegedStaffEmail(email: string | null | undefined): boolean {
  return PRIVILEGED_STAFF_EMAILS.has((email ?? "").trim().toLowerCase());
}

export function getPrivilegedStaffEmails(): readonly string[] {
  return [...PRIVILEGED_STAFF_EMAILS];
}
