import { NextResponse } from "next/server";
import { z } from "zod";
import { changeFlowgridPassword } from "@/lib/auth/intern-store";
import { buildSessionCookieConfig, verifySameOriginRequest } from "@/lib/auth/request-security";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
  getAuthenticatedFirebaseActor,
} from "@/lib/firebase/server";

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(8, "New password must be at least 8 characters.").max(128),
});

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const actor = await getAuthenticatedFirebaseActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const parsed = ChangePasswordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Provide current and new passwords." },
      { status: 400 },
    );
  }

  const result = await changeFlowgridPassword({
    actor,
    currentPassword: parsed.data.currentPassword,
    newPassword: parsed.data.newPassword,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const updatedToken = createSignedSessionToken(result.actor);
  const redirectTo = result.actor.role === "admin" ? "/admin" : "/learn";

  const response = NextResponse.json(
    {
      updated: true,
      role: result.actor.role,
      mustChangePassword: false,
      redirectTo,
      user: {
        id: result.actor.uid,
        email: result.actor.email,
        name: result.actor.displayName,
        role: result.actor.role,
        emailVerified: result.actor.emailVerified,
        authProvider: result.actor.authProvider,
        mustChangePassword: false,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(
    FIREBASE_SESSION_COOKIE_NAME,
    updatedToken,
    buildSessionCookieConfig(request, 60 * 60 * 24 * 5),
  );

  return response;
}
