import type { CourseDefinition } from "./types";
import { CREATIVE_WEB_MODULES_A } from "./creative-web-modules-a";
import { CREATIVE_WEB_MODULES_B } from "./creative-web-modules-b";

export * from "./types";

export const DEFAULT_COURSE_ID = "course-creative-web-dev";
export const DEFAULT_COURSE_SLUG = "creative-web-development";
export const DEFAULT_PROJECT_SLUG = "build-award-worthy-website";

export const DEFAULT_COMPLETION_REQUIREMENTS: string[] = [
  "Watch curated tutorials, study technical guides, pass lesson knowledge checks, and finish practical exercises across all 8 modules",
  "Pass each module checkpoint quiz and the final Creative Web Assessment",
  "Build, deploy, and earn administrator approval on the Final Project: Build an Award-Worthy Interactive Website",
];

export const CREATIVE_WEB_COURSE: CourseDefinition = {
  id: DEFAULT_COURSE_ID,
  slug: DEFAULT_COURSE_SLUG,
  title: "Creative Web Development: From AI to Immersive Experiences",
  subtitle:
    "An intensive studio curriculum teaching Flowgrid interns how to art-direct, architect, and ship award-worthy interactive websites using AI coding agents, Modern React, Motion, Spline 3D, Three.js, React Three Fiber, GSAP, Lenis, WebGL shaders, Astro, and Vercel.",
  category: "Creative Web",
  level: "Studio Intensive · 8 Modules",
  pricePaise: 0,
  currency: "INR",
  estimatedHours: 48,
  mentorName: "Gokul Raj",
  mentorRole: "Flowgrid Creative Engineering Lead",
  prerequisites: [
    "Comfort writing modern JavaScript/TypeScript, HTML, CSS, and navigating GitHub repositories",
  ],
  outcomes: [
    "Art-direct editorial typography, modular design systems, and studio-grade moodboards",
    "Partner effectively with Google Antigravity, Google Stitch, and GitHub Copilot to architect React apps cleanly",
    "Ship interactive 3D hero experiences using Spline, Three.js, React Three Fiber, and compressed GLTF models",
    "Choreograph 60fps scroll storytelling with GSAP ScrollTrigger, Lenis, Motion, Canvas particles, and GLSL shaders",
    "Deliver and deploy an award-caliber interactive website live to Vercel with a crisp GitHub case study",
  ],
  includes: [
    "8 structured studio modules with 37 in-depth lessons and verified tutorial videos",
    "Practical coding exercises, interactive quizzes with explanations, and module checkpoints",
    "Skill Constellation & Interactive Learning Roadmap visualization tracking every acquired skill",
    "Mandatory Final Capstone Project with direct administrator code & live-site review",
  ],
  linkedInternshipSlug: "",
  linkedInternshipTitle: "Flowgrid Creative Web Residency",
  internshipDurationWeeks: 8,
  completionRequirements: [...DEFAULT_COMPLETION_REQUIREMENTS],
  internshipDisclosure:
    "Private internal training curriculum exclusively for authorized Flowgrid interns.",
  isPublished: true,
  contentStatus: "published",
  modules: [...CREATIVE_WEB_MODULES_A, ...CREATIVE_WEB_MODULES_B],
  project: {
    slug: DEFAULT_PROJECT_SLUG,
    title: "Build an Award-Worthy Interactive Website",
    summary:
      "Design, build, and deploy a complete, responsive, studio-grade interactive website for a chosen real-world industry (Architecture, Fashion, Automotive, Restaurant, Creative Studio, Tech Product, or Digital Agency) combining React, GSAP/Motion animations, and interactive 3D.",
    brief:
      "Apply everything across Modules 1–8 to craft a cohesive, live, interactive flagship website worthy of international studio showcases. Choose a real industry vertical—such as Architecture, Luxury Fashion, Electric Automotive, Fine Dining, Creative Studio, Developer Tech Product, or Digital Agency—and execute bespoke art direction from moodboard and typography through 3D hero craft, scroll choreography, live Vercel hosting, and clean GitHub presentation.",
    estimatedHours: 16,
    problemStatement:
      "Most portfolios ship generic component templates without cohesive storytelling, tactile motion physics, or technical craft. Your challenge is to design and engineer a flagship interactive website that unites bold editorial art direction with real-time 3D and 60fps animation.",
    useCase:
      "Select one real-world domain (Architecture, Fashion, Automotive, Restaurants, Creative Studios, Tech Products, or Digital Agencies) and build a complete production web experience—zero Lorem Ipsum.",
    technologies: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Motion / GSAP + Lenis",
      "Spline / Three.js / React Three Fiber",
      "Vercel",
    ],
    milestones: [
      "Define creative direction, moodboard tokens, typography system, and >= 5 section architecture",
      "Build responsive modular React sections with GSAP ScrollTrigger / Lenis or Motion transitions",
      "Integrate an interactive 3D hero or scene (Spline, Three.js, or React Three Fiber) with clean mobile fallback",
      "Optimize Core Web Vitals, verify mobile (390px) & desktop layouts, and deploy live to Vercel",
      "Publish a clean GitHub repository + professional README (and optional presentation walkthrough video)",
    ],
    deliverables: [
      "Project title & clear description explaining creative direction and industry concept",
      "Public GitHub repository URL with clean modular codebase and professional README",
      "Live deployed website URL (Vercel or production HTTPS URL) verified on desktop and mobile",
      "List of technologies used (e.g. React, GSAP, Lenis, Three.js / Spline, Tailwind CSS)",
      "Optional project presentation / demo walkthrough video URL",
    ],
    rubric: [
      "Built with React, strong visual direction, editorial typography, and clear layout hierarchy",
      "Includes minimum 5 meaningful, cohesive sections (no generic placeholder copy)",
      "Smooth tactile animations (GSAP / Motion / Lenis) and interactive 3D elements (Spline / Three.js / R3F)",
      "Fully responsive & optimized across 390px mobile and desktop viewports",
      "Deployed live URL works cleanly without console errors, accompanied by a professional GitHub README",
    ],
    structuredRubric: [
      {
        criterion: "Visual Direction, Typography & 5+ Section Layout Craft",
        weightPercent: 30,
        expectation:
          "Cohesive industry identity, crisp contrast, clean modular grid spacing, and >=5 purposeful interactive sections.",
      },
      {
        criterion: "Animation & Interactive 3D Execution",
        weightPercent: 30,
        expectation:
          "Smooth GSAP/Motion transitions, Lenis or scroll rhythm, and responsive Spline / Three.js / R3F 3D integration running fluidly.",
      },
      {
        criterion: "Responsive Craft, Accessibility & Code Architecture",
        weightPercent: 20,
        expectation:
          "Zero mobile overflow at 390px, semantic keyboard navigation, clean TypeScript/React structure, and optimized assets.",
      },
      {
        criterion: "Live Deployment & Documentation",
        weightPercent: 20,
        expectation:
          "Live HTTPS Vercel website loads cleanly without broken paths or console errors, backed by a polished GitHub README.",
      },
    ],
    submissionInstructions: [
      "Complete Modules 1–8 lessons, practical exercises, quizzes, and the course assessment.",
      "Click Start Project, then submit your Project Title, Description, GitHub Repository URL, Live Website URL, Technologies Used, and optional Presentation Video URL.",
      "Track status updates directly inside your dashboard: Submitted -> Under Review -> Approved or Improvements Requested.",
    ],
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
  },
};

export const SEED_COURSES: CourseDefinition[] = [CREATIVE_WEB_COURSE];
