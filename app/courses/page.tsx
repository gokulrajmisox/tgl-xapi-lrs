import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/header";
import { SiteFooter } from "@/components/site-footer";
import { CoursesDiscoveryClient } from "@/components/courses-discovery-client";
import { resolveCurrentActor } from "@/lib/certifications/store";
import { listCoursesCatalog } from "@/lib/courses/store";

export const metadata = {
  title: "Academy Course — Flowgrid Learning",
  description:
    "Flowgrid Learning internal Creative Web Development academy for authorized interns.",
};

export default async function CoursesCatalogPage() {
  const actor = await resolveCurrentActor();

  if (!actor.user) {
    redirect("/auth/login?next=/courses");
  }
  if (actor.user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  const courses = await listCoursesCatalog(actor.user.id);
  const isAdmin = actor.user.role === "admin";

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-32 sm:px-6 md:px-12 md:pt-40">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-10">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              Flowgrid Learning · Creative Web Development Academy
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">
              From AI workflows to{" "}
              <span className="font-serif font-normal italic text-accent">
                award-worthy 3D sites.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
              Private internal curriculum for Flowgrid interns covering Awwwards art direction, Google Antigravity, Google Stitch, React, Framer Motion, GSAP, Three.js, Spline, GLSL shaders, and Vercel production deployment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/learn"
              className="tgl-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium text-foreground hover:border-foreground/30 whitespace-nowrap shrink-0"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              Back to My Learning
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-medium text-primary-foreground whitespace-nowrap shrink-0"
              >
                Manage Intern Access
              </Link>
            )}
          </div>
        </div>

        <div className="mt-10">
          <CoursesDiscoveryClient courses={courses} isAdmin={isAdmin} />
        </div>
      </main>
      <SiteFooter note="Flowgrid Learning — Internal Creative Web Development Academy for authorized Flowgrid interns." />
    </div>
  );
}
