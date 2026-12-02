import { NextResponse } from "next/server";

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto?.toLowerCase().includes("https")) return true;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export function buildSessionCookieConfig(request: Request, maxAgeSeconds: number) {
  const secure = isHttpsRequest(request);
  return {
    httpOnly: true,
    secure,
    sameSite: (secure ? "none" : "lax") as "none" | "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export function verifySameOriginRequest(request: Request): NextResponse | null {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return null;

  const targetHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();

  if (!targetHost) return null;

  try {
    const originHost = new URL(originHeader).host;
    if (originHost !== targetHost) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  }

  return null;
}
