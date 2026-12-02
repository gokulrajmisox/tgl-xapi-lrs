"use client";

import Link from "next/link";
import { useFirebaseAuth } from "@/components/firebase-provider";

const COURSE_HREF = "/courses/creative-web-development";

const internFooterLinks = [
  { label: "Dashboard", href: "/learn" },
  { label: "Creative Web Course", href: COURSE_HREF },
  { label: "Profile", href: "/profile" },
  { label: "Update Password", href: "/auth/change-password" },
];

export function SiteFooter({ note }: { note?: string }) {
  const { isStaff } = useFirebaseAuth();
  const visibleLinks = isStaff
    ? [...internFooterLinks, { label: "Admin Console", href: "/admin" }]
    : internFooterLinks;

  return (
    <footer className="border-t border-border bg-background px-6 py-10 text-muted-foreground md:px-12 lg:px-20">
      <div className="mx-auto max-w-[1280px] space-y-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="space-y-3">
            <Link
              href="/learn"
              aria-label="Flowgrid Learning"
              className="inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-foreground/20 text-[10px] font-semibold tracking-[-0.06em]">
                FG
              </span>
              <span className="text-xs font-semibold tracking-[0.16em]">
                FLOWGRID LEARNING
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              {note ??
                "Internal Creative Web Development Academy exclusively for Flowgrid interns. Learn AI engineering, React, Motion, Spline, Three.js, GSAP, Shaders, and live deployment."}
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-xs sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-4"
          >
            {visibleLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-border pt-5 text-[11px] sm:flex-row sm:items-center">
          <p className="text-muted-foreground">
            © 2026 Flowgrid Learning. Internal Academy Portal.
          </p>
          <p className="text-muted-foreground">Creative Web Development</p>
        </div>
      </div>
    </footer>
  );
}
