import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyFlowgridCredentials } from "@/lib/auth/intern-store";
import { syncFirebaseUserRecord } from "@/lib/auth/profile-sync";
import { buildSessionCookieConfig, verifySameOriginRequest } from "@/lib/auth/request-security";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
} from "@/lib/firebase/server";

const LoginSchema = z.object({
  email: z.string().trim().email("Enter a valid Flowgrid email address."),
  password: z.string().min(1, "Enter your password."),
});

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const parsed = LoginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Email and password are required." },
      { status: 400 },
    );
  }

  const verification = await verifyFlowgridCredentials({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (!verification.ok) {
    return NextResponse.json(
      { error: verification.error },
      { status: verification.status },
    );
  }

  const { actor } = verification;
  await syncFirebaseUserRecord(actor);

  const sessionToken = createSignedSessionToken(actor);
  const redirectTo = actor.mustChangePassword
    ? "/auth/change-password"
    : actor.role === "admin"
      ? "/admin"
      : "/learn";

  const response = NextResponse.json(
    {
      authenticated: true,
      role: actor.role,
      mustChangePassword: Boolean(actor.mustChangePassword),
      redirectTo,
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
