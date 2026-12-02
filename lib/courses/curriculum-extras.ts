export type CourseAnnouncement = {
  id: string;
  title: string;
  body: string;
  authorName: string;
  publishedAt: string;
  pinned?: boolean;
};

export type CourseAssignment = {
  id: string;
  title: string;
  prompt: string;
  deliverableHint: string;
  estimatedMinutes: number;
};

export type CourseQuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  questionType?: "conceptual" | "code" | "scenario";
};

export type CourseQuiz = {
  id: string;
  title: string;
  passingScorePercent: number;
  questions: CourseQuizQuestion[];
};

export type CourseExtras = {
  skills: string[];
  certificateInfo: string;
  announcements: CourseAnnouncement[];
  assignments: CourseAssignment[];
  quiz: CourseQuiz;
};

export const COURSE_EXTRAS_BY_SLUG: Record<string, CourseExtras> = {
  "creative-web-development": {
    skills: [
      "Visual Direction & Typography",
      "Google Antigravity & Stitch",
      "Modern React & Motion",
      "Spline, Three.js & R3F",
      "GSAP ScrollTrigger & Lenis",
      "Canvas, GLSL Shaders & OGL",
      "Vite, Tailwind & Astro",
      "Vercel Production Launch",
    ],
    certificateInfo:
      "Internal Flowgrid Learning residency curriculum—complete all 8 modules, exercises, quizzes, and earn administrator approval on your Award-Worthy Interactive Website.",
    announcements: [
      {
        id: "ann-cw-1",
        title: "Welcome to Flowgrid Creative Web Academy",
        body: "Work progressively through Modules 1–8. Remember to complete every lesson's hands-on practical exercise and pass its knowledge check quiz before marking the lesson complete.",
        authorName: "Gokul Raj",
        publishedAt: "2026-12-01T09:00:00.000Z",
        pinned: true,
      },
      {
        id: "ann-cw-2",
        title: "Final Project Submission Checklist",
        body: "Choose an authentic industry domain (Architecture, Fashion, Automotive, Creative Studio, Tech Product, Hospitality) and verify your live Vercel deployment URL on both desktop and 390px mobile before submitting.",
        authorName: "Gokul Raj",
        publishedAt: "2026-12-01T10:30:00.000Z",
      },
    ],
    assignments: [
      {
        id: "asgn-cw-1",
        title: "Studio Moodboard & DESIGN.md Architecture",
        prompt:
          "Share your DESIGN.md creative thesis, color tokens, fluid typography scale, and reference notes prepared for Google Stitch / Antigravity workflows.",
        deliverableHint: "Short architecture note + GitHub Gist or repository link",
        estimatedMinutes: 35,
      },
      {
        id: "asgn-cw-2",
        title: "Interactive 3D & Scroll Choreography Prototype",
        prompt:
          "Share a sandbox link or preview branch combining an interactive Spline/R3F hero with smooth GSAP ScrollTrigger or Motion choreography.",
        deliverableHint: "GitHub branch URL or Vercel preview URL",
        estimatedMinutes: 45,
      },
    ],
    quiz: {
      id: "quiz-creative-web-final",
      title: "Creative Web Academy Assessment",
      passingScorePercent: 75,
      questions: [
        {
          id: "q-cw-final-1",
          prompt: "Which strategy ensures a Spline or React Three Fiber 3D hero loads quickly without hurting Core Web Vitals?",
          options: [
            "Render instant readable HTML typography, lazy-load the 3D bundle behind Suspense, and optimize GLB assets + DPR",
            "Block the whole page behind a 5-second splash curtain before printing text",
            "Upload uncompressed 40MB geometry and 8K textures",
            "Capture native vertical wheel scrolling across the entire hero",
          ],
          correctIndex: 0,
          explanation: "Deferring heavy 3D bundles, capping DPR <= 2, and compressing GLB models keeps initial paint instantaneous.",
        },
        {
          id: "q-cw-final-2",
          prompt: "How do you guarantee GSAP ScrollTrigger and Lenis stay synchronized inside React without memory leaks?",
          options: [
            "Drive lenis.raf inside gsap.ticker, trigger ScrollTrigger.update on scroll, wrap animations in gsap.context(), and clean up on unmount",
            "Call setState inside every animation frame",
            "Animate margin-left and top without cleanup",
            "Pin full-height blocks inside mobile phones without matchMedia",
          ],
          correctIndex: 0,
          explanation: "Unified ticker synchronization and gsap.context().revert() prevent jitter and StrictMode double-mount leaks.",
        },
        {
          id: "q-cw-final-3",
          prompt: "Why use Astro Islands (`client:visible`) on content-heavy studio portfolios when appropriate?",
          options: [
            "Compiles static editorial content to zero-JS HTML while hydrating only interactive React/WebGL islands on scroll",
            "Forces software canvas rendering everywhere",
            "Disables responsive breakpoints",
            "Replaces CSS custom properties with inline styles",
          ],
          correctIndex: 0,
          explanation: "Selective island hydration boosts initial load performance on editorial sites.",
        },
        {
          id: "q-cw-final-4",
          prompt: "What happens if an AI-generated React component omits WebGL/GSAP cleanup or hardcodes desktop widths?",
          options: [
            "GPU leaks, orphaned listeners, and broken 390px mobile layouts ship into production unless engineers audit code line by line",
            "Vercel automatically fixes the DOM on deploy",
            "TypeScript blocks CSS overflow bugs automatically",
            "Users experience faster scrolling",
          ],
          correctIndex: 0,
          explanation: "AI accelerates implementation, but engineers remain accountable for lifecycle cleanup, accessibility, and mobile QA.",
        },
      ],
    },
  },
};

export function getCourseExtras(slug: string): CourseExtras {
  return (
    COURSE_EXTRAS_BY_SLUG[slug] ??
    COURSE_EXTRAS_BY_SLUG["creative-web-development"]
  );
}
