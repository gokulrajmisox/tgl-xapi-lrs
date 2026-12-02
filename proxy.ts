import { NextResponse, type NextRequest } from "next/server";
import { isAuthorizedFlowgridEmail } from "@/lib/auth/intern-store";
import {
  FIREBASE_SESSION_COOKIE_NAME,
  verifySignedSessionToken,
} from "@/lib/firebase/server";

const PUBLIC_AUTH_PREFIXES = [
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/action",
];

const RETIRED_PUBLIC_PATHS = [
  "/auth/sign-up",
  "/auth/sign-up-success",
  "/certificates",
  "/verify",
  "/admin/certifications",
];

function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isRetiredPath(pathname: string): boolean {
  return RETIRED_PUBLIC_PATHS.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isAdminPath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/mentor" ||
    pathname.startsWith("/mentor/")
  );
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/api/")) {
    return NextResponse.next({ request });
  }

  const cookieToken = request.cookies.get(FIREBASE_SESSION_COOKIE_NAME)?.value;
  const decoded = cookieToken ? verifySignedSessionToken(cookieToken) : null;
  const authStatus = decoded ? isAuthorizedFlowgridEmail(decoded.email) : null;
  const isAuthenticated = Boolean(decoded && authStatus?.authorized);

  if (isRetiredPath(pathname)) {
    const dest = isAuthenticated
      ? authStatus?.role === "admin"
        ? "/admin"
        : "/learn"
      : "/auth/login";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  if (pathname === "/") {
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL("/auth/login", request.url));
    }
    if (decoded?.mustChangePassword || authStatus?.mustChangePassword) {
      return NextResponse.redirect(new URL("/auth/change-password", request.url));
    }
    const homeDest = authStatus?.role === "admin" ? "/admin" : "/learn";
    return NextResponse.redirect(new URL(homeDest, request.url));
  }

  if (!isAuthenticated) {
    if (isPublicAuthPath(pathname)) {
      return NextResponse.next({ request });
    }
    const loginUrl = new URL("/auth/login", request.url);
    if (pathname !== "/auth/change-password") {
      loginUrl.searchParams.set("next", `${pathname}${search}`);
    }
    return NextResponse.redirect(loginUrl);
  }

  const mustResetPassword = Boolean(
    decoded?.mustChangePassword || authStatus?.mustChangePassword,
  );
  if (mustResetPassword && pathname !== "/auth/change-password") {
    return NextResponse.redirect(new URL("/auth/change-password", request.url));
  }

  if (!mustResetPassword && pathname === "/auth/change-password") {
    const homeDest = authStatus?.role === "admin" ? "/admin" : "/learn";
    return NextResponse.redirect(new URL(homeDest, request.url));
  }

  if (isPublicAuthPath(pathname)) {
    const homeDest = authStatus?.role === "admin" ? "/admin" : "/learn";
    return NextResponse.redirect(new URL(homeDest, request.url));
  }

  if (isAdminPath(pathname) && authStatus?.role !== "admin") {
    return NextResponse.redirect(new URL("/learn", request.url));
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
