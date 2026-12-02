"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Compass, Menu, X } from "lucide-react";
import Magnet from "@/components/react-bits/Magnet";
import MenuOptionWheel from "@/components/react-bits/MenuOptionWheel";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { useFirebaseAuth } from "@/components/firebase-provider";
import { SignOutButton } from "@/components/sign-out-button";

const COURSE_HREF = "/courses/creative-web-development";

const studentLinks = [
  { label: "Dashboard", href: "/learn" },
  { label: "Course", href: COURSE_HREF },
  { label: "Profile", href: "/profile" },
];

const wheelDestinations = [
  {
    label: "Dashboard",
    href: "/learn",
    summary:
      "Your Flowgrid Learning workspace with Skill Constellation, Learning Roadmap, and Final Project tracker.",
  },
  {
    label: "Creative Web Course",
    href: COURSE_HREF,
    summary:
      "8-module Creative Web Development studio track spanning AI coding, React, Spline 3D, Three.js, GSAP, Shaders, and Vercel.",
  },
  {
    label: "Profile",
    href: "/profile",
    summary:
      "Manage your Flowgrid intern profile details, password update, and workspace theme polarity.",
  },
  {
    label: "Admin Console",
    href: "/admin",
    summary:
      "Provision intern accounts, assign course access, review Final Project deployments, and edit curriculum modules.",
  },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [wheelIndex, setWheelIndex] = useState(0);
  const { signedIn, isStaff } = useFirebaseAuth();

  const visibleLinks = isStaff
    ? [...studentLinks, { label: "Admin Console", href: "/admin" }]
    : studentLinks;
  const visibleDestinations = isStaff
    ? wheelDestinations
    : wheelDestinations.slice(0, 3);
  const selectedDestination =
    visibleDestinations[wheelIndex] ?? visibleDestinations[0];

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="tgl-nav fixed inset-x-0 top-0 z-50 px-4 pt-3.5 md:px-8">
      <div className="tgl-glass-strong mx-auto flex max-w-[1440px] items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5 md:px-6">
        <Magnet padding={48} magnetStrength={4} maxOffset={6}>
          <Link
            href={signedIn ? (isStaff ? "/admin" : "/learn") : "/auth/login"}
            className="group flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-3"
            aria-label="Flowgrid Learning home"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-foreground/20 text-[10px] font-semibold tracking-[-0.06em] text-foreground">
              FG
            </span>
            <span className="text-[10px] font-semibold tracking-[0.11em] text-foreground sm:text-[11px] sm:tracking-[0.16em]">
              FLOWGRID LEARNING
            </span>
          </Link>
        </Magnet>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:gap-8 md:flex">
          {visibleLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Magnet key={link.href} padding={40} magnetStrength={4.5} maxOffset={5}>
                <Link
                  href={link.href}
                  className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap px-1 text-[13px] transition-colors ${
                    active
                      ? "font-semibold text-accent"
                      : "text-foreground/75 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              </Magnet>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          <ThemeSwitcher variant="compact" />
          {signedIn ? (
            <div className="px-2">
              <SignOutButton />
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap px-2.5 py-2 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          )}
          <Magnet padding={64} magnetStrength={2.8} maxOffset={8} scale={1.03}>
            <Link
              href={signedIn ? COURSE_HREF : "/auth/login"}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              {signedIn ? "Open Course" : "Intern Login"} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </Magnet>
          <Magnet padding={48} magnetStrength={3.5} maxOffset={6}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu overlay" : "Open menu overlay"}
              aria-expanded={menuOpen}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground/80 transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              {menuOpen ? <X size={17} aria-hidden="true" /> : <Compass size={17} aria-hidden="true" />}
            </button>
          </Magnet>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <ThemeSwitcher variant="compact" />
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive navigation menu"
          className="tgl-glass-strong mx-auto mt-2 grid max-h-[calc(100dvh-5.5rem)] max-w-[1440px] gap-6 overflow-y-auto rounded-3xl bg-background/95 p-5 backdrop-blur-2xl dark:bg-[#0d0d10]/95 md:grid-cols-[1.05fr_.95fr] md:p-8"
        >
          <div className="tgl-subsurface flex flex-col justify-between rounded-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
                Flowgrid Navigator
              </p>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid size-10 place-items-center rounded-full border border-border text-foreground/75 hover:text-foreground md:hidden"
              >
                <X size={16} />
              </button>
            </div>

            <div className="my-2 h-[250px] w-full sm:h-[290px]">
              <MenuOptionWheel
                items={visibleDestinations.map((d) => d.label)}
                defaultSelected={wheelIndex}
                side="left"
                fontSize={1.7}
                spacing={1.45}
                curve={0.85}
                tilt={5.5}
                blur={1.2}
                fade={0.26}
                inset={16}
                onChange={(idx) => setWheelIndex(idx)}
                onActivate={(idx) => {
                  const target = visibleDestinations[idx];
                  if (target) {
                    setMenuOpen(false);
                    router.push(target.href);
                  }
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="max-w-sm text-xs leading-5 text-muted-foreground">
                {selectedDestination.summary}
              </p>
              <Magnet padding={55} magnetStrength={2.5} maxOffset={7}>
                <Link
                  href={selectedDestination.href}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
                >
                  Open {selectedDestination.label}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </Magnet>
            </div>
          </div>

          <nav aria-label="Quick navigation links" className="flex flex-col justify-between gap-5">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Workspace Routes
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {visibleDestinations.map((item, idx) => (
                  <Magnet key={item.href} padding={40} magnetStrength={4} maxOffset={5}>
                    <Link
                      href={item.href}
                      onMouseEnter={() => setWheelIndex(idx)}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-11 w-full items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors ${
                        wheelIndex === idx
                          ? "border-accent/50 bg-accent/10 text-foreground"
                          : "border-border bg-background/50 text-foreground/80 hover:border-foreground/25 hover:text-foreground"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </Magnet>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-border pt-4">
              <div>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Theme Appearance
                </p>
                <ThemeSwitcher variant="segmented" />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border px-4 py-2.5 text-xs">
                {signedIn ? (
                  <>
                    <Link
                      href="/auth/change-password"
                      onClick={() => setMenuOpen(false)}
                      className="text-foreground/80 hover:text-foreground"
                    >
                      Change password
                    </Link>
                    <SignOutButton />
                  </>
                ) : (
                  <Link
                    href="/auth/login"
                    onClick={() => setMenuOpen(false)}
                    className="font-medium text-accent"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
