import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedFlowgridEmail } from "@/lib/auth/intern-store";
import { syncFirebaseUserRecord } from "@/lib/auth/profile-sync";
import { buildSessionCookieConfig, verifySameOriginRequest } from "@/lib/auth/request-security";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
  getAuthenticatedFirebaseActor,
  verifyFirebaseIdToken,
} from "@/lib/firebase/server";

const SessionPayloadSchema = z.object({
  idToken: z.string().min(20),
  displayName: z.string().trim().max(120).optional(),
});

export async function GET(request: Request) {
  const actor = await getAuthenticatedFirebaseActor(request);
  const authCheck = actor ? isAuthorizedFlowgridEmail(actor.email) : null;

  if (!actor || !authCheck?.authorized) {
    const res = NextResponse.json(
      { authenticated: false, user: null },
      { headers: { "Cache-Control": "no-store" } },
    );
    if (request.headers.get("cookie")?.includes(FIREBASE_SESSION_COOKIE_NAME)) {
      res.cookies.set(FIREBASE_SESSION_COOKIE_NAME, "", buildSessionCookieConfig(request, 0));
    }
    return res;
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        id: actor.uid,
        email: actor.email,
        name: actor.displayName || authCheck.displayName || "",
        role: authCheck.role,
        emailVerified: actor.emailVerified,
        authProvider: actor.authProvider,
        mustChangePassword: Boolean(actor.mustChangePassword || authCheck.mustChangePassword),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const parsed = SessionPayloadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid Firebase ID token is required." },
      { status: 400 },
    );
  }

  const verified = await verifyFirebaseIdToken(parsed.data.idToken);
  if (!verified) {
    return NextResponse.json(
      { error: "Invalid or expired Firebase authentication token." },
      { status: 401 },
    );
  }

  const authCheck = isAuthorizedFlowgridEmail(verified.email);
  if (!authCheck.authorized) {
    return NextResponse.json(
      {
        error:
          authCheck.reason ||
          "Access restricted to authorized Flowgrid interns and administrators.",
      },
      { status: 403 },
    );
  }

  const effectiveName =
    parsed.data.displayName?.trim() || verified.displayName || authCheck.displayName || "";
  const actor = {
    ...verified,
    uid: authCheck.internId ?? verified.uid,
    displayName: effectiveName,
    role: authCheck.role,
    mustChangePassword: authCheck.mustChangePassword,
    status: authCheck.status,
  };

  await syncFirebaseUserRecord(actor);

  const sessionToken = createSignedSessionToken(actor);
  const response = NextResponse.json(
    {
      authenticated: true,
      user: {
        id: actor.uid,
        email: actor.email,
        name: actor.displayName,
        role: actor.role,
        emailVerified: actor.emailVerified,
        authProvider: actor.authProvider,
        mustChangePassword: Boolean(actor.mustChangePassword),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(
    FIREBASE_SESSION_COOKIE_NAME,
    sessionToken,
    buildSessionCookieConfig(request, 60 * 60 * 24 * 5),
  );

  return response;
}

export async function DELETE(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const response = NextResponse.json(
    { authenticated: false, user: null },
    { headers: { "Cache-Control": "no-store" } },
  );
  response.cookies.set(FIREBASE_SESSION_COOKIE_NAME, "", buildSessionCookieConfig(request, 0));
  return response;
}
