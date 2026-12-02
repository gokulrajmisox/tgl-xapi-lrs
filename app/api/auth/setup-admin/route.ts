import { NextResponse } from "next/server";
import { z } from "zod";
import {
  claimAdminInitialPassword,
  needsAdminInitialSetup,
} from "@/lib/auth/intern-store";
import { buildSessionCookieConfig, verifySameOriginRequest } from "@/lib/auth/request-security";
import {
  createSignedSessionToken,
  FIREBASE_SESSION_COOKIE_NAME,
} from "@/lib/firebase/server";

const SetupAdminSchema = z.object({
  email: z.string().trim().email("Enter the designated administrator email."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  name: z.string().trim().min(2).max(120).optional(),
});

export async function GET() {
  return NextResponse.json(
    { needsAdminSetup: needsAdminInitialSetup() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const parsed = SetupAdminSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid administrator setup payload." },
      { status: 400 },
    );
  }

  const result = await claimAdminInitialPassword({
    email: parsed.data.email,
    password: parsed.data.password,
    name: parsed.data.name,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const sessionToken = createSignedSessionToken(result.actor);
  const response = NextResponse.json(
    {
      configured: true,
      redirectTo: "/admin",
      user: {
        id: result.actor.uid,
        email: result.actor.email,
        name: result.actor.displayName,
        role: result.actor.role,
        emailVerified: true,
        authProvider: "password",
        mustChangePassword: false,
      },
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(
    FIREBASE_SESSION_COOKIE_NAME,
    sessionToken,
    buildSessionCookieConfig(request, 60 * 60 * 24 * 5),
  );

  return response;
}
