import { pathways, type Pathway } from "./pathways";

export type NodeKind = "concept" | "project" | "touchpoint";

export type ResourceReference = {
  id: string;
  title: string;
  provider: string;
  url: string;
  duration: string;
  kind: "reading" | "interactive" | "reference";
};

export type LearningNode = {
  id: string;
  slug: string;
  title: string;
  kind: NodeKind;
  pathwaySlug: string;
  pathwayNumber: string;
  summary: string;
  estimatedMinutes: number;
  prerequisites: string[];
  relatedNodeIds: string[];
  projectSlug?: string;
  mentorName: string;
  mentorRole: string;
  x: number;
  y: number;
  resources: ResourceReference[];
};

export type PeerWorkExample = {
  id: string;
  learnerName: string;
  cohort: string;
  summary: string;
  artifactUrl: string;
  mentorHighlight: string;
};

export type ProjectBrief = {
  slug: string;
  title: string;
  pathwaySlug: string;
  pathwayNumber: string;
  category: string;
  difficulty: string;
  estimatedHours: number;
  summary: string;
  brief: string;
  whyItMatters?: string;
  stepByStep?: string[];
  requiredSkills?: string[];
  submissionDeadline?: string;
  submissionMethod?: string;
  evaluationCriteria?: string[];
  deliverables: string[];
  relatedConceptIds: string[];
  relatedProjectSlugs: string[];
  mentorName: string;
  mentorRole: string;
  cohortName: string;
  internshipSlug?: string;
  resources: ResourceReference[];
  peerWork: PeerWorkExample[];
};

export type EnrichedPathway = Pathway & {
  slug: string;
  mentorName: string;
  mentorRole: string;
  cohortName: string;
};

export const enrichedPathways: EnrichedPathway[] = pathways.map((p) => ({
  ...p,
  slug: "creative-web-development",
  mentorName: "Gokul Raj",
  mentorRole: "Flowgrid Creative Engineering Lead",
  cohortName: "Flowgrid Creative Studio Cohort",
}));

export const learningProjects: ProjectBrief[] = [
  {
    slug: "build-award-worthy-website",
    title: "Build an Award-Worthy Interactive Website",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    category: "Creative Web",
    difficulty: "Studio Capstone",
    estimatedHours: 16,
    summary:
      "Design, build, and deploy an award-caliber interactive website for a chosen real-world industry combining React, bold visual direction, responsive typography, GSAP/Motion animations, and interactive 3D (Spline, Three.js, or React Three Fiber).",
    brief:
      "Bring Modules 1–8 together by designing and launching a cohesive flagship interactive website across at least 5 meaningful sections. Choose an authentic industry vertical—Architecture, Fashion, Automotive, Restaurants, Creative Studios, Tech Products, or Digital Agencies—execute studio visual direction, integrate interactive 3D and smooth scroll/motion choreography, deploy live to Vercel, and submit your GitHub repository.",
    whyItMatters:
      "Demonstrates your end-to-end creative engineering range: taste in art direction, AI-partnered execution, 60fps GSAP/Motion transitions, real-time 3D integration, mobile polish, and live Vercel deployment.",
    stepByStep: [
      "Lock your target industry domain, moodboard DESIGN.md tokens, and >= 5 section architecture.",
      "Click Start Project to unlock the interactive submission form.",
      "Build responsive React sections with interactive 3D (Spline/Three.js/R3F) and GSAP/Motion choreography.",
      "Deploy cleanly to Vercel, verify desktop & 390px mobile views, and polish your GitHub README.",
      "Submit Project Title, Description, GitHub URL, Live Website URL, Technologies Used, and optional walkthrough Video URL.",
    ],
    requiredSkills: [
      "Creative Direction & Typography",
      "Modern React & Motion",
      "Spline / Three.js / R3F",
      "GSAP ScrollTrigger & Lenis",
      "Vercel Production Launch",
    ],
    submissionDeadline: "Complete after finishing Modules 1–8 and the course assessment.",
    submissionMethod:
      "Project Title + Description + Public GitHub Repository URL + Live Deployed Website URL + Technologies Used + Optional Presentation Video URL",
    evaluationCriteria: [
      "Built with React, crisp visual direction, strong typography, and modular layout hierarchy",
      "Includes minimum 5 meaningful sections with authentic domain copy",
      "Integrates smooth animation (GSAP / Motion / Lenis) and interactive 3D elements",
      "Fully responsive & optimized across desktop and 390px mobile viewports",
      "Deployed live website loads cleanly accompanied by a professional GitHub README",
    ],
    deliverables: [
      "Live deployed website URL (Vercel or production HTTPS domain)",
      "GitHub repository URL with clean TypeScript/React architecture and professional README",
      "List of technologies implemented across UI, animation, 3D, and shaders",
      "Optional recorded presentation walkthrough video URL",
    ],
    relatedConceptIds: [
      "cw-creative-direction",
      "cw-ai-workflows",
      "cw-react-motion",
      "cw-3d-spline-r3f",
      "cw-gsap-lenis",
      "cw-shaders-webgl",
      "cw-architecture-astro",
      "cw-production-vercel",
    ],
    relatedProjectSlugs: [],
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    cohortName: "Flowgrid Creative Studio Cohort",
    resources: [
      {
        id: "res-cw-awwwards",
        title: "Awwwards Site of the Day Reference Archive",
        provider: "Awwwards",
        url: "https://www.awwwards.com/",
        duration: "15 min",
        kind: "reference",
      },
      {
        id: "res-cw-gsap",
        title: "GSAP ScrollTrigger & React Lifecycle Guide",
        provider: "GSAP",
        url: "https://gsap.com/resources/React/",
        duration: "20 min",
        kind: "reading",
      },
      {
        id: "res-cw-r3f",
        title: "React Three Fiber Documentation",
        provider: "Poimandres",
        url: "https://r3f.docs.pmnd.rs/",
        duration: "20 min",
        kind: "reference",
      },
    ],
    peerWork: [],
  },
];

export const learningNodes: LearningNode[] = [
  {
    id: "cw-creative-direction",
    slug: "cw-creative-direction",
    title: "Visual Direction & Design Systems",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Awwwards standards, editorial typography, layout hierarchy, and studio moodboards.",
    estimatedMinutes: 195,
    prerequisites: [],
    relatedNodeIds: ["cw-ai-workflows", "cw-architecture-astro"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 12,
    y: 28,
    resources: [],
  },
  {
    id: "cw-ai-workflows",
    slug: "cw-ai-workflows",
    title: "AI-Powered Web Engineering",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Google Antigravity, Google Stitch, Copilot, prompt precision, and code auditing.",
    estimatedMinutes: 235,
    prerequisites: ["cw-creative-direction"],
    relatedNodeIds: ["cw-react-motion", "cw-production-vercel"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 34,
    y: 28,
    resources: [],
  },
  {
    id: "cw-react-motion",
    slug: "cw-react-motion",
    title: "Modern React & Motion Physics",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Reusable interactive React sections, Router transitions, Motion spring primitives.",
    estimatedMinutes: 230,
    prerequisites: ["cw-ai-workflows"],
    relatedNodeIds: ["cw-3d-spline-r3f", "cw-gsap-lenis"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 56,
    y: 28,
    resources: [],
  },
  {
    id: "cw-3d-spline-r3f",
    slug: "cw-3d-spline-r3f",
    title: "Spline & React Three Fiber 3D",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Cameras, studio lighting, interactive Spline hero scenes, and optimized GLTF models.",
    estimatedMinutes: 245,
    prerequisites: ["cw-react-motion"],
    relatedNodeIds: ["cw-shaders-webgl", "cw-proj-flagship"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 34,
    y: 62,
    resources: [],
  },
  {
    id: "cw-gsap-lenis",
    slug: "cw-gsap-lenis",
    title: "GSAP ScrollTrigger & Lenis",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Timelines, pinned storytelling, parallax depth, horizontal rails, and smooth scroll sync.",
    estimatedMinutes: 245,
    prerequisites: ["cw-react-motion"],
    relatedNodeIds: ["cw-shaders-webgl", "cw-proj-flagship"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 56,
    y: 62,
    resources: [],
  },
  {
    id: "cw-shaders-webgl",
    slug: "cw-shaders-webgl",
    title: "Shaders, OGL & Canvas Particles",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "HTML5 Canvas particles, cursor interactions, GLSL shaders, and OGL distortion transitions.",
    estimatedMinutes: 250,
    prerequisites: ["cw-3d-spline-r3f", "cw-gsap-lenis"],
    relatedNodeIds: ["cw-architecture-astro", "cw-proj-flagship"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 78,
    y: 62,
    resources: [],
  },
  {
    id: "cw-architecture-astro",
    slug: "cw-architecture-astro",
    title: "Tailwind v4, Vite & Astro Craft",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Scalable project structure, responsive craft, Astro islands, Core Web Vitals & SEO.",
    estimatedMinutes: 205,
    prerequisites: ["cw-creative-direction", "cw-react-motion"],
    relatedNodeIds: ["cw-production-vercel"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 78,
    y: 28,
    resources: [],
  },
  {
    id: "cw-production-vercel",
    slug: "cw-production-vercel",
    title: "Vercel Launch & Case Study QA",
    kind: "concept",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Cross-device testing, production bundle tuning, Vercel deployment, and presentation.",
    estimatedMinutes: 225,
    prerequisites: ["cw-architecture-astro"],
    relatedNodeIds: ["cw-proj-flagship"],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 90,
    y: 28,
    resources: [],
  },
  {
    id: "cw-proj-flagship",
    slug: "cw-proj-flagship",
    title: "Capstone: Award-Worthy Interactive Website",
    kind: "project",
    pathwaySlug: "creative-web-development",
    pathwayNumber: "01",
    summary: "Build, deploy live on Vercel, and submit your flagship interactive creative website.",
    estimatedMinutes: 960,
    prerequisites: ["cw-production-vercel", "cw-shaders-webgl"],
    relatedNodeIds: [],
    projectSlug: "build-award-worthy-website",
    mentorName: "Gokul Raj",
    mentorRole: "Flowgrid Creative Engineering Lead",
    x: 90,
    y: 62,
    resources: [],
  },
];

export function findPathwayByParam(param: string): EnrichedPathway | undefined {
  return enrichedPathways.find(
    (p) => p.slug === param || p.number === param,
  );
}

export function getNodesForPathway(pathwaySlug: string): LearningNode[] {
  return learningNodes.filter((n) => n.pathwaySlug === pathwaySlug);
}

export function getProjectsForPathway(pathwaySlug: string): ProjectBrief[] {
  return learningProjects.filter((p) => p.pathwaySlug === pathwaySlug);
}

export function findProjectBySlug(slug: string): ProjectBrief | undefined {
  return learningProjects.find((p) => p.slug === slug);
}

export function findNodeById(id: string): LearningNode | undefined {
  return learningNodes.find((n) => n.id === id);
}

export type ResolvedProjectGuidance = {
  whyItMatters: string;
  stepByStep: string[];
  requiredSkills: string[];
  submissionDeadline: string;
  submissionMethod: string;
  evaluationCriteria: string[];
};

export type ProjectGuidanceInput = {
  slug: string;
  title: string;
  estimatedHours: number;
  deliverables: string[];
  pathwaySlug?: string;
  category?: string;
  relatedConceptIds?: string[];
  milestones?: string[];
  rubric?: string[];
  whyItMatters?: string;
  stepByStep?: string[];
  requiredSkills?: string[];
  submissionDeadline?: string;
  submissionMethod?: string;
  evaluationCriteria?: string[];
};

export function getProjectGuidance(project: ProjectGuidanceInput): ResolvedProjectGuidance {
  const enriched = findProjectBySlug(project.slug);
  const pathwaySlug = project.pathwaySlug ?? enriched?.pathwaySlug;
  const pathway = pathwaySlug
    ? enrichedPathways.find((p) => p.slug === pathwaySlug)
    : undefined;
  const conceptIds = project.relatedConceptIds ?? enriched?.relatedConceptIds ?? [];
  const conceptTitles = conceptIds
    .map((id) => learningNodes.find((n) => n.id === id)?.title)
    .filter((t): t is string => Boolean(t));

  const deliverables =
    project.deliverables.length > 0
      ? project.deliverables
      : (enriched?.deliverables ?? []);

  const defaultSteps =
    project.milestones && project.milestones.length > 0
      ? [
          `Click "Start Project" to register your work in progress and unlock the submission workspace.`,
          ...project.milestones,
          `Deploy live on Vercel and submit your GitHub URL, live site URL, and technologies used.`,
        ]
      : [
          `Click "Start Project" to initiate your flagship capstone.`,
          `Build responsive sections with GSAP/Motion animations and interactive 3D.`,
          `Deploy live on Vercel and push clean documented code to GitHub.`,
        ];

  return {
    whyItMatters:
      project.whyItMatters ??
      enriched?.whyItMatters ??
      `Shipping "${project.title}" proves end-to-end mastery of creative web direction, interactive 3D, and modern React engineering in ${pathway?.title ?? project.category ?? "Creative Web Development"}.`,
    stepByStep: project.stepByStep ?? enriched?.stepByStep ?? defaultSteps,
    requiredSkills:
      project.requiredSkills ??
      enriched?.requiredSkills ??
      Array.from(new Set([...(pathway?.skills ?? []), ...conceptTitles])).slice(0, 5),
    submissionDeadline:
      project.submissionDeadline ??
      enriched?.submissionDeadline ??
      `Target ~${project.estimatedHours} hrs focused studio craft after finishing all 8 modules`,
    submissionMethod:
      project.submissionMethod ??
      enriched?.submissionMethod ??
      "Project Title + Description + GitHub URL + Live Deployed URL + Technologies Used + Optional Video Walkthrough URL",
    evaluationCriteria:
      project.evaluationCriteria ??
      enriched?.evaluationCriteria ??
      (project.rubric && project.rubric.length > 0
        ? project.rubric
        : [
            ...deliverables,
            "Cohesive visual hierarchy, smooth motion physics, interactive 3D integration, and crisp mobile craft",
          ]),
  };
}
