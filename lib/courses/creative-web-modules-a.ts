import type { CourseModule } from "./types";

export const CREATIVE_WEB_MODULES_A: CourseModule[] = [
  {
    id: "mod-cw-1",
    sortOrder: 1,
    title: "Module 1: The New Era of Web Design",
    summary:
      "Analyze award-winning digital experiences, define creative direction and visual storytelling, design coherent typography and layout systems, and assemble production moodboards.",
    estimatedMinutes: 195,
    skills: ["Creative Direction", "Design Systems", "Editorial Typography"],
    learningOutcomes: [
      "Deconstruct Site-of-the-Day websites across pacing, visual hierarchy, typography, and interaction craft",
      "Translate brand positioning into a structured moodboard and token-driven design system",
      "Establish modular grids, typographic scales, and surface contrast for studio-grade builds",
    ],
    lessons: [
      {
        id: "les-cw-1-1",
        sortOrder: 1,
        title: "What Makes an Award-Winning Website & Awwwards Standards",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Understand the four pillars used by international juries (Design, Usability, Creativity, Content) and how digital studios elevate ordinary marketing pages into memorable interactive experiences.",
        skills: ["Creative Direction", "Awwwards Critique"],
        youtubeVideoId: "9TUzpQujYHA",
        youtubeUrl: "https://www.youtube.com/watch?v=9TUzpQujYHA",
        videoTitle: "5 keys to design AWWWARD winning websites",
        videoDescription:
          "Breakdown of art direction, typography contrast, focal rhythm, motion restraint, and technical polish on award-winning sites.",
        videoCreator: "BONT (Adrian Somoza)",
        learningObjectives: [
          "Evaluate websites across Design, Usability, Creativity, and Content dimensions",
          "Separate purposeful art direction from gratuitous animation overload",
          "Identify narrative pacing hooks above the fold",
        ],
        realWorldContext:
          "Studios such as Active Theory, Immersive Garden, and Lusion ship experiences that feel cohesive because every pixel—typography, cursor physics, sound or shader—serves one clear visual thesis.",
        noteSections: [
          {
            heading: "Design Craft Without Compromising Usability",
            body: "Award-caliber creative sites never hide navigation behind guesswork. Visitors immediately understand who the studio or product is, what action sits above the fold, and how scrolling unlocks the next beat. High contrast, generous negative space, and crisp interaction states keep creative ambition effortless to browse.",
            codeSnippet: `/* Semantic editorial token scale */\n:root {\n  --surface-canvas: #09090b;\n  --surface-elevated: #141418;\n  --ink-primary: #fafafa;\n  --ink-muted: #a1a1aa;\n  --accent-signal: #b9a9d6;\n  --ease-editorial: cubic-bezier(0.22, 1, 0.36, 1);\n}`,
            takeaway: "Memorable design pairs bold aesthetic direction with effortless orientation and crisp hierarchy.",
          },
          {
            heading: "Editorial Storytelling Over Generic Sections",
            body: "Average sites stack identical feature boxes; exceptional sites pace reveals like film editing. Alternate tight macro views (oversized headline + focused 3D object) with spacious micro views (technical specification grids and case study metrics).",
            takeaway: "Use scale contrast and intentional silence between sections so key moments command attention.",
          },
        ],
        bestPractices: [
          "Audit every above-the-fold composition at both 1440x900 desktop and 390x844 mobile before adding motion.",
          "Limit custom fonts to 2 deliberate voices (editorial serif/display + crisp technical sans or monospace).",
          "Reserve continuous motion for subtle ambient cues; trigger expressive animation from user scroll or pointer intent.",
        ],
        commonMistakes: [
          {
            mistake: "Blocking initial paint behind a forced 4-second loading curtain",
            whyItHappens: "Heavy unoptimized assets get hidden behind artificial splash preloaders.",
            fix: "Stream hero HTML and display typography in <150ms and hydrate secondary WebGL layers progressively.",
          },
          {
            mistake: "Competing focal points inside the hero viewport",
            whyItHappens: "Stacking badges, floating widgets, tickers, and verbose copy simultaneously.",
            fix: "Commit to one visual focal point paired with one unmistakable value statement.",
          },
        ],
        realWorldExamples: [
          { siteName: "Lusion Studio", url: "https://lusion.co/", note: "Cohesive real-time 3D direction with fast typographic orientation." },
          { siteName: "Bruno Simon Portfolio", url: "https://bruno-simon.com/", note: "Interactive playfulness anchored in responsive feedback." },
          { siteName: "Awwwards SOTD Archive", url: "https://www.awwwards.com/websites/sites_of_the_day/", note: "Daily benchmark for modern creative web craft." },
        ],
        practicalExercise: {
          title: "Awwwards Benchmark Teardown Matrix",
          difficulty: "Guided",
          estimatedMinutes: 25,
          objective: "Critique two live Site-of-the-Day projects across visual direction, typography, layout rhythm, and performance.",
          instructions: [
            "Open two studio or showcase websites from Awwwards SOTD.",
            "Measure time-to-first-clarity above the fold and list font pairings + grid columns.",
            "Document one technique you will adopt and one accessibility improvement you would ship.",
          ],
          expectedOutput: "Written teardown covering hierarchy, color tokens, motion purpose, and mobile behavior.",
          hints: ["Inspect computed font-family and font-size ratios in Chrome DevTools."],
        },
        knowledgeCheck: {
          question: "Which rule keeps a creative, animation-rich website genuinely usable?",
          options: [
            "Hide navigation inside unlabeled gestures until scroll reaches 50%",
            "Establish immediate visual orientation above the fold while letting motion reinforce hierarchy",
            "Force a 5-second blocking splash animation before rendering any text",
            "Stack four distinct display fonts inside every section",
          ],
          correctIndex: 1,
          explanation: "Award-worthy digital experiences pair expressive motion and layout with immediate clarity and reliable navigation.",
        },
        lessonQuiz: [
          {
            id: "q-cw-1-1a",
            prompt: "Why do studios contrast macro and micro layout sections down a long-form landing page?",
            options: [
              "To increase CSS bundle size",
              "To establish editorial pacing and avoid monotonous card-stack fatigue",
              "To disable keyboard navigation",
              "To prevent responsive wrapping",
            ],
            correctIndex: 1,
            explanation: "Alternating expansive hero visuals with dense structured technical specs creates natural visual rhythm.",
          },
          {
            id: "q-cw-1-1b",
            prompt: "What should render before optional WebGL or heavy 3D canvases finish initializing?",
            options: [
              "A blank white screen with zero fallback",
              "Core editorial typography, semantic navigation, and styled surface layout",
              "An endless JavaScript alert dialog",
              "Unstyled raw JSON logs",
            ],
            correctIndex: 1,
            explanation: "Fast first contentful paint lets users read immediately while 3D layers hydrate progressively.",
          },
        ],
        resources: [
          { id: "res-cw-1-1", title: "Awwwards Nominees & SOTD", provider: "Awwwards", url: "https://www.awwwards.com/", duration: "15 min" },
          { id: "res-cw-1-2", title: "MDN: Visual Hierarchy Basics", provider: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-1-2",
        sortOrder: 2,
        title: "Creative Direction, Visual Storytelling & Reference Research",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Build disciplined reference boards beyond Dribbble clichés—translating architecture, automotive industrial design, editorial print, and cinema pacing into digital interaction systems.",
        skills: ["Creative Direction", "Visual Storytelling"],
        youtubeVideoId: "YJ3QuPUeqmU",
        youtubeUrl: "https://www.youtube.com/watch?v=YJ3QuPUeqmU",
        videoTitle: "Designing an AWWWards website (in 1 day)",
        videoDescription:
          "End-to-end creative direction workflow from research references and visual narrative framing to art-directed layout.",
        videoCreator: "Finn Dollimore",
        learningObjectives: [
          "Collect cross-disciplinary inspiration from print magazines, industrial design, and film",
          "Write a concise visual narrative arc across 5+ website sections",
          "Extract repeatable visual rules rather than copying static screenshots",
        ],
        noteSections: [
          {
            heading: "Research Outside SaaS Templates",
            body: "Copying other SaaS landing pages creates homogenization. Pull framing ratios from Swiss editorial posters, surface finishes from Leica or Braun hardware, lighting mood from cinema cinematography, and transition choreography from motion reels.",
            takeaway: "Original digital craft borrows principles from physical design and cinema—not neighboring SaaS clones.",
          },
          {
            heading: "Narrative Pacing Across Five Beats",
            body: "Structure creative sites as five connected beats: (1) Hook & atmosphere, (2) Core proposition & interactive proof, (3) Craft detail / technology depth, (4) Real showcase / portfolio specimen, (5) Direct conversion or invitation.",
            codeSnippet: `export const NARRATIVE_SECTIONS = [\n  { id: "hero", role: "Atmosphere & Thesis", height: "100svh" },\n  { id: "thesis", role: "Interactive Concept Proof", height: "90vh" },\n  { id: "craft", role: "Scroll Specimen & Details", height: "120vh" },\n  { id: "showcase", role: "Featured Case Studies", height: "auto" },\n  { id: "footer-cta", role: "Direct Studio Action", height: "70vh" },\n] as const;`,
            takeaway: "Every section exists to advance comprehension or emotional conviction—never as filler.",
          },
        ],
        bestPractices: [
          "Write a 1-sentence creative thesis before opening Figma or code (e.g., 'Architectural brutalism meets weightless kinetic typography').",
          "Collect 12–15 targeted reference artifacts organized into Typography, Palette/Light, Grid, and Motion behavior.",
        ],
        commonMistakes: [
          {
            mistake: "Combining unrelated trends inside one project",
            whyItHappens: "Pulling neon cyberpunk shaders, playful clay 3D, and Swiss grid rules into the same layout.",
            fix: "Curate aggressively: discard any visual element that breaks the central creative thesis.",
          },
        ],
        realWorldExamples: [
          { siteName: "Immersive Garden", url: "https://immersive-g.com/", note: "Cinematic pacing anchored in coherent lighting." },
          { siteName: "Active Theory", url: "https://activetheory.net/", note: "Intentional dark atmosphere paired with tactile transitions." },
        ],
        practicalExercise: {
          title: "Five-Beat Narrative Blueprint",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Draft a 5-section creative brief and reference specification for your chosen target industry.",
          instructions: [
            "Pick one target domain (Architecture, Fashion, Automotive, Creative Studio, Tech Product, Hospitality).",
            "Define a 1-sentence Creative Thesis and select 2 visual references per category (Grid, Type, Materiality, Motion).",
            "Write section titles and interaction intent for all 5+ sections.",
          ],
          expectedOutput: "Structured Creative Direction Spec ready for Module 2 implementation planning.",
          hints: ["Anchor transitions to domain metaphors—e.g. blueprint folds for Architecture, studio lighting sweeps for Automotive."],
        },
        knowledgeCheck: {
          question: "Why should design research draw from Swiss print posters, hardware design, and film?",
          options: [
            "It avoids the cookie-cutter fatigue caused by copying existing SaaS templates",
            "Print posters automatically export React code",
            "Browsers cannot display digital inspiration",
            "It eliminates the need for responsive CSS",
          ],
          correctIndex: 0,
          explanation: "Cross-medium inspiration yields original spatial composition, pacing, and materiality.",
        },
        lessonQuiz: [
          {
            id: "q-cw-1-2a",
            prompt: "What happens when you borrow lighting and pacing from multiple clashing aesthetics?",
            options: [
              "Higher Lighthouse score",
              "Fragmented visual identity without a clear brand thesis",
              "Automatic responsiveness",
              "Faster bundle compilation",
            ],
            correctIndex: 1,
            explanation: "Cohesive experiences filter every visual decision through one disciplined creative direction.",
          },
          {
            id: "q-cw-1-2b",
            prompt: "How should reference screenshots be translated into your build?",
            options: [
              "Reproduce pixel-for-pixel including someone else's brand logos",
              "Extract underlying grid ratios, typographic scales, contrast rules, and motion timing",
              "Embed static screenshots as full-page images",
              "Skip typography customization",
            ],
            correctIndex: 1,
            explanation: "Professional engineers extract structural proportions and interaction physics rather than cloning layouts verbatim.",
          },
        ],
        resources: [
          { id: "res-cw-1-3", title: "Godly Website Inspiration", provider: "Godly", url: "https://godly.website/", duration: "10 min" },
        ],
      },
      {
        id: "les-cw-1-3",
        sortOrder: 3,
        title: "Design Systems, Layout Composition & Typographic Hierarchy",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Engineer fluid typographic scales using clamp(), Swiss 12-column grids, semantic surface tokens, and strict contrast budgets that scale effortlessly across viewports.",
        skills: ["Design Systems", "Editorial Typography"],
        youtubeVideoId: "rLTvSiKt0vk",
        youtubeUrl: "https://www.youtube.com/watch?v=rLTvSiKt0vk",
        videoTitle: "My no BS guide to mastering beautiful typography in web design",
        videoDescription:
          "Practical typography masterclass covering pairing, optical tracking, line height, and expressive visual scale.",
        videoCreator: "By Huy",
        learningObjectives: [
          "Configure fluid display headlines with CSS clamp() and tight negative letter-spacing",
          "Apply tabular numerals (tabular-nums) on metrics, timelines, and counters",
          "Build semantic color & spacing tokens that adapt cleanly across themes",
        ],
        noteSections: [
          {
            heading: "Fluid Typography & Optical Kerning",
            body: "Display headlines need tighter tracking (-0.04em to -0.06em) and compact line-height (0.95 to 1.08), whereas technical body copy requires generous leading (1.55–1.65) and controlled measure (58–68 characters max) so long editorial sections read effortlessly.",
            codeSnippet: `.display-headline {\n  font-size: clamp(2.5rem, 6.5vw, 5.75rem);\n  line-height: 0.98;\n  letter-spacing: -0.05em;\n  text-wrap: balance;\n}\n\n.metric-readout {\n  font-variant-numeric: tabular-nums;\n}`,
            takeaway: "Large type tightens line-height and tracking; body copy prioritizes breathability and 60ch line measure.",
          },
          {
            heading: "12-Column Editorial Grids & Asymmetric Balance",
            body: "Creative layouts intentionally leave 2–4 columns open as structural breathing room rather than stretching cards edge-to-edge. Asymmetric column splits (7/5 or 8/4) feel studio-authored immediately.",
            takeaway: "Negative space is a structural grid element, not wasted area.",
          },
        ],
        bestPractices: [
          "Enable tabular-nums on all numeric readouts, quiz scores, timers, and slide indices so digits never jitter.",
          "Enforce WCAG AA contrast (>= 4.5:1 body text, >= 3:1 large text) even over subtle gradients or backdrop blur.",
        ],
        commonMistakes: [
          {
            mistake: "Using default 1.5 line-height on massive 72px hero headings",
            whyItHappens: "Forgetting to override body line-height utilities on display text.",
            fix: "Apply leading-[0.98] or tight display line-height paired with text-wrap: balance.",
          },
        ],
        realWorldExamples: [
          { siteName: "Linear.app", url: "https://linear.app/", note: "Razor-sharp typographic contrast, hairline borders, and disciplined spacing." },
          { siteName: "Stripe Press", url: "https://press.stripe.com/", note: "Editorial print precision ported cleanly to interactive grids." },
        ],
        practicalExercise: {
          title: "Fluid Type & Grid Token Sheet",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Build a CSS/Tailwind token sheet defining fluid hero, section, body, caption, and tabular metric scales.",
          instructions: [
            "Define CSS custom properties for background, elevated surface, hairline border, primary ink, muted ink, and accent.",
            "Implement clamp() font scales for display, heading, and body copy.",
            "Build a responsive 12-column asymmetric split demo at 390px and 1280px.",
          ],
          expectedOutput: "Zero horizontal overflow at 390px with balanced typographic hierarchy.",
          hints: ["Use CSS text-wrap: balance for multi-line display titles."],
        },
        knowledgeCheck: {
          question: "How should optical tracking and line-height differ between a 72px hero headline and 15px body copy?",
          options: [
            "Hero headlines need positive tracking +0.1em and 2.0 line-height",
            "Hero headlines take tighter negative letter-spacing (-0.04em to -0.06em) and tight leading (~1.0), while body copy keeps ~1.6 leading",
            "Both should share identical tracking and line-height",
            "Body copy should use uppercase tracking 0.3em",
          ],
          correctIndex: 1,
          explanation: "Large display glyphs look disconnected unless letter-spacing and leading tighten proportionally.",
        },
        lessonQuiz: [
          {
            id: "q-cw-1-3a",
            prompt: "Why enable font-variant-numeric: tabular-nums on animated counters and progress percentages?",
            options: [
              "To make numbers italic",
              "To give every digit identical horizontal width so values do not jitter sideways as numbers update",
              "To compress SVG paths",
              "To preload Google Fonts faster",
            ],
            correctIndex: 1,
            explanation: "Monospace-width numerals keep layout aligned cleanly during real-time animation and state changes.",
          },
          {
            id: "q-cw-1-3b",
            prompt: "What happens when body paragraph line lengths exceed ~85 characters without max-width constraints?",
            options: [
              "Readers lose line-to-line eye tracking and reading comprehension drops",
              "Tailwind refuses to compile",
              "WebGL frame rates double",
              "Grid columns auto-collapse",
            ],
            correctIndex: 0,
            explanation: "Constraining editorial copy around 58–68ch dramatically improves readability.",
          },
        ],
        resources: [
          { id: "res-cw-1-4", title: "Utopia Fluid Type Calculator", provider: "Utopia", url: "https://utopia.fyi/type/calculator/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-1-4",
        sortOrder: 4,
        title: "Building a Premium Website Moodboard & Spacing Rhythm",
        lessonType: "video",
        durationLabel: "55 min",
        summary:
          "Synthesize photography lighting, surface grain, micro-border contrast, and proportional vertical rhythm into a pre-production moodboard that anchors AI and manual engineering.",
        skills: ["Creative Direction", "Design Systems", "Editorial Typography"],
        youtubeVideoId: "HBwAq6yifr0",
        youtubeUrl: "https://www.youtube.com/watch?v=HBwAq6yifr0",
        videoTitle: "Web Typography Tutorial - Perfect Styling and Spacing with Archetype",
        videoDescription:
          "Step-by-step demonstration pairing fonts and calibrating modular spacing intervals for harmonious digital layouts.",
        videoCreator: "Rock Your Brand®",
        learningObjectives: [
          "Translate brand mood into concrete color values, hairline border opacities, and shadow recipes",
          "Establish a consistent 4px/8px baseline spacing scale across cards and sections",
          "Export a markdown design spec (DESIGN.md) usable by both engineers and AI agents",
        ],
        noteSections: [
          {
            heading: "Anatomy of a Production Moodboard",
            body: "A usable moodboard goes beyond pretty collages—it freezes surface contrast (e.g. obsidian #090909 vs elevated #111115), border luminance (rgba(255,255,255,0.08)), active button anatomy, easing curve specs, and photography lighting direction.",
            codeSnippet: `# DESIGN.md — Creative Surface Spec\n- Canvas: #09090B | Card Surface: #121217\n- Border: 1px solid rgba(255, 255, 255, 0.08)\n- Typography: Plus Jakarta Sans (Display/UI) + JetBrains Mono (Specs)\n- Motion Curve: cubic-bezier(0.22, 1, 0.36, 1)\n- Spacing Rhythm: Section pad 96px–140px | Card pad 24px–32px`,
            takeaway: "Written design rules inside DESIGN.md eliminate guesswork when building components or prompting AI.",
          },
        ],
        bestPractices: [
          "Avoid harsh box-shadows on dark backgrounds; rely on subtle surface step contrast and 1px hairline top-highlights instead.",
        ],
        commonMistakes: [
          {
            mistake: "Wrapping every piece of metadata inside colorful rounded pill badges",
            whyItHappens: "Overusing pill tags makes static labels compete with real buttons and creates visual noise.",
            fix: "Render static metadata cleanly as refined monospace/muted text separated by middots (·) and keep solid treatments strictly for interactive buttons.",
          },
        ],
        realWorldExamples: [
          { siteName: "Raycast", url: "https://www.raycast.com/", note: "Subtle surface hierarchy using light hairlines instead of heavy drop shadows." },
        ],
        practicalExercise: {
          title: "Author Your Studio DESIGN.md",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Produce a machine- and human-readable DESIGN.md document defining surfaces, typography, spacing, and motion principles.",
          instructions: [
            "Pick one primary surface mode (Dark Obsidian or Crisp Architectural Light) plus contrast rules.",
            "Document exact hex/rgba tokens, typographic pairs, spacing multiples, and zero-clutter UI rules.",
          ],
          expectedOutput: "Complete DESIGN.md ready for Module 2 Google Stitch & Antigravity workflows.",
          hints: ["Include explicit component rules for primary CTA vs secondary link vs inline metadata."],
        },
        knowledgeCheck: {
          question: "How should dark obsidian interfaces establish card elevation without heavy muddy drop shadows?",
          options: [
            "Bright neon glowing borders around every container",
            "Step up background luminance slightly and use delicate 1px hairline borders",
            "Apply thick 4px solid colored stripes to every card side",
            "Render black text on dark gray backgrounds",
          ],
          correctIndex: 1,
          explanation: "Subtle surface luminance shifts paired with delicate 1px borders look crisp and architectural.",
        },
        lessonQuiz: [
          {
            id: "q-cw-1-4a",
            prompt: "Why is writing a concrete DESIGN.md specification valuable before prompting AI coding agents?",
            options: [
              "It slows down Vite hot reload",
              "It constrains generated components to cohesive fonts, spacing, surfaces, and interactive patterns",
              "It disables TypeScript typechecking",
              "It removes CSS custom properties",
            ],
            correctIndex: 1,
            explanation: "Explicit token and hierarchy specs turn vague AI outputs into disciplined, consistent engineering.",
          },
        ],
        resources: [
          { id: "res-cw-1-5", title: "Refactoring UI Principles", provider: "Tailwind", url: "https://tailwindcss.com/docs/styling-with-utility-classes", duration: "20 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-1",
      title: "Module 1 Check: Visual Direction & Design Systems",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-1-1",
          prompt: "Which combination creates unmistakable editorial hierarchy on a creative website?",
          options: [
            "Equal font sizes on headings and body copy wrapped inside dense pill badges",
            "Fluid clamped display typography paired with negative tracking, clean spacing rhythm, and disciplined surface contrast",
            "Full-screen blocking splash preloaders on every route click",
            "Randomly mixed color gradients on every card",
          ],
          correctIndex: 1,
          explanation: "Editorial contrast, balanced grid breathing room, and restrained styling create instant craft.",
        },
        {
          id: "mq-cw-1-2",
          prompt: "What role does a written DESIGN.md file serve in creative engineering?",
          options: [
            "Replaces Git commits",
            "Codifies surface tokens, typographic scales, and motion rules so human devs and AI tools stay visually aligned",
            "Disables mobile media queries",
            "Auto-publishes DNS records",
          ],
          correctIndex: 1,
          explanation: "Codified design rules ensure multi-section websites remain visually consistent.",
        },
      ],
    },
  },
  {
    id: "mod-cw-2",
    sortOrder: 2,
    title: "Module 2: AI-Powered Website Development",
    summary:
      "Master Google Antigravity, Google Stitch, GitHub Copilot, and autonomous coding agents as deliberate engineering partners—turning design references into reviewed, production-grade GitHub deliverables.",
    estimatedMinutes: 235,
    skills: ["Google Antigravity", "Google Stitch", "Prompt Engineering", "Agentic Workflows"],
    learningOutcomes: [
      "Use Google Stitch to explore, iterate, and export structured UI layouts and design tokens",
      "Operate Google Antigravity and agentic IDEs to turn architecture plans into modular React components",
      "Review, refactor, debug, and verify AI-generated code cleanly through disciplined GitHub workflows",
    ],
    lessons: [
      {
        id: "les-cw-2-1",
        sortOrder: 1,
        title: "Introduction to AI-Assisted Development & GitHub Copilot",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Adopt an architectural mindset when pairing with GitHub Copilot: use inline context, repository instructions, and deliberate decomposition instead of vague single-shot prompts.",
        skills: ["GitHub Copilot", "AI Workflows"],
        youtubeVideoId: "SJqGYwRq0uc",
        youtubeUrl: "https://www.youtube.com/watch?v=SJqGYwRq0uc",
        videoTitle: "How to use GitHub Copilot (the complete beginner's guide)",
        videoDescription:
          "Official GitHub walkthrough covering inline chat, multi-file edits, custom instructions, and secure web development habits.",
        videoCreator: "GitHub",
        learningObjectives: [
          "Configure repository-level instructions so Copilot respects TypeScript strictness and Tailwind tokens",
          "Distinguish Ask, Edit, and Agent modes by task risk and scope",
        ],
        noteSections: [
          {
            heading: "Partner Mindset vs Code Slot-Machine",
            body: "Weak developers ask AI to 'make a cool portfolio'; strong creative engineers specify state models, responsive breakpoints, accessibility contracts, and performance limits first. AI accelerates implementation speed when architecture decisions stay human-led.",
            codeSnippet: `// .github/copilot-instructions.md\n- Use TypeScript strict types and functional React components.\n- Prefer native <button> / <Link> semantics and respect prefers-reduced-motion.\n- Keep Tailwind utility composition clean; zero inline hex clutter when tokens exist.`,
            takeaway: "Explicit constraints produce clean, predictable AI assistance across files.",
          },
        ],
        bestPractices: [
          "Maintain a concise instruction file documenting stack versions, folder structure, and visual rules.",
        ],
        commonMistakes: [
          {
            mistake: "Accepting giant multi-component diffs without reading imports or types",
            whyItHappens: "Rushing through agent edits introduces stale libraries and security gaps.",
            fix: "Review every diff hunk by hunk and verify with TypeScript compiler checks immediately.",
          },
        ],
        realWorldExamples: [
          { siteName: "GitHub Copilot Docs", url: "https://docs.github.com/en/copilot", note: "Custom instructions & workspace context patterns." },
        ],
        practicalExercise: {
          title: "Write a Repository AI Instruction File",
          difficulty: "Guided",
          estimatedMinutes: 20,
          objective: "Author a strict engineering rule sheet guiding AI assistants on code quality, design tokens, and testing.",
          instructions: [
            "List your target stack (React, TypeScript, Tailwind CSS, GSAP/Three.js).",
            "Write 6 concrete non-negotiables covering typography, accessibility, and modular folder structure.",
          ],
          expectedOutput: "Ready-to-commit instruction spec preventing AI regressions.",
          hints: ["Include explicit bans on deprecated libraries or placeholder media."],
        },
        knowledgeCheck: {
          question: "Why add repository-wide AI instructions before building multi-file React sections?",
          options: [
            "To avoid compiling TypeScript",
            "To anchor every generated component to shared conventions, accessibility rules, and design tokens",
            "To hide compiler errors",
            "To embed private API secrets inside Git",
          ],
          correctIndex: 1,
          explanation: "Persistent rules keep multiple AI edits stylistically and structurally unified.",
        },
        lessonQuiz: [
          {
            id: "q-cw-2-1a",
            prompt: "When should you choose Edit/Plan review instead of autonomous blind edits?",
            options: [
              "When modifying authentication, payment validation, or core layout state across routes",
              "Never—always auto-accept all edits without inspecting",
              "Only when writing plain text files",
              "Only after production deploy",
            ],
            correctIndex: 0,
            explanation: "High-impact architecture and security boundaries require careful inspection before merging.",
          },
        ],
        resources: [
          { id: "res-cw-2-1", title: "GitHub Copilot Best Practices", provider: "GitHub", url: "https://docs.github.com/en/copilot", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-2-2",
        sortOrder: 2,
        title: "Using Google Antigravity as an AI Development Environment",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Leverage Google Antigravity's agentic IDE workflow: orchestrate planning artifacts, parallel file synthesis, terminal verification, and browser previews cleanly.",
        skills: ["Google Antigravity", "Agentic Workflows"],
        youtubeVideoId: "PYXewmzhunU",
        youtubeUrl: "https://www.youtube.com/watch?v=PYXewmzhunU",
        videoTitle: "Google Stitch + Google Antigravity Agents FREE Website tutorial",
        videoDescription:
          "Practical demonstration linking Stitch UI generation with Antigravity coding agents for high-craft modern websites.",
        videoCreator: "Matt Tutorials",
        learningObjectives: [
          "Structure multi-turn agent prompts with crisp file scopes and acceptance checks",
          "Combine Antigravity planning mode with browser visual inspection loops",
        ],
        noteSections: [
          {
            heading: "Plan First, Implement Second, Verify Always",
            body: "Agentic environments excel when given unambiguous boundaries: target routes, data shapes, responsive rules, and build/verification commands. Inspect every generated section inside a live browser viewport at desktop and 390px mobile widths.",
            codeSnippet: `// Example Antigravity Task Prompt\n"Using DESIGN.md tokens, implement <HeroShowcase /> in src/components/HeroShowcase.tsx.\nConstraints:\n1) Preserve crisp readable HTML copy during initial paint.\n2) Defer WebGL canvas mounting smoothly.\n3) Run npm run build + visually inspect mobile & desktop breakpoints."`,
            takeaway: "Tight scope + measurable verification checks multiply Antigravity agent reliability.",
          },
        ],
        bestPractices: [
          "Break full websites into modular vertical slices (Shell -> Hero -> Narrative Sections -> Interactive Showcase) rather than 1-prompting 10 pages.",
        ],
        commonMistakes: [
          {
            mistake: "Letting an agent refactor unrelated files during a visual tweak",
            whyItHappens: "Open-ended prompts without target scope.",
            fix: "Name exact target modules and verify diffs before continuing.",
          },
        ],
        realWorldExamples: [
          { siteName: "Google Codelabs: Stitch + Antigravity", url: "https://codelabs.developers.google.com/", note: "Official MCP & agentic frontend generation workflow." },
        ],
        practicalExercise: {
          title: "Antigravity Task Specification",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Convert one section from your Module 1 spec into a scoped Antigravity implementation brief.",
          instructions: [
            "Define file paths, props interface, visual constraints from DESIGN.md, and mobile collapse rules.",
            "Specify exact terminal verification checks (lint + build).",
          ],
          expectedOutput: "Crisp, unambiguous engineering specification ready for agent execution.",
          hints: ["Always declare interactive states: hover, focus-visible, loading, empty, error."],
        },
        knowledgeCheck: {
          question: "What makes Google Antigravity tasks significantly more accurate on complex websites?",
          options: [
            "Omitting all file constraints",
            "Breaking builds into vertical slices anchored by DESIGN.md rules and explicit build checks",
            "Disabling TypeScript validation",
            "Deleting CSS tokens",
          ],
          correctIndex: 1,
          explanation: "Scoped vertical tasks paired with design specs and compile checks yield clean modular components.",
        },
        lessonQuiz: [
          {
            id: "q-cw-2-2a",
            prompt: "Why inspect rendered routes in a browser after agent code generation?",
            options: [
              "TypeScript compiles visual layout bugs like clipping, low contrast, or horizontal overflow without error",
              "Compilers verify CSS visual contrast automatically",
              "Browsers compile Node backends",
              "It skips testing responsive breakpoints",
            ],
            correctIndex: 0,
            explanation: "A clean build does not guarantee good visual layout—visual inspection catches overflow and contrast regressions.",
          },
        ],
        resources: [
          { id: "res-cw-2-2", title: "Google Developers Codelabs", provider: "Google", url: "https://codelabs.developers.google.com/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-2-3",
        sortOrder: 3,
        title: "Google Stitch UI Generation & Reference-to-Plan Workflows",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Use Google Stitch (and Stitch MCP) to rapidly explore multiple editorial UI directions, extract component structure, and convert screenshots/references into modular implementation blueprints.",
        skills: ["Google Stitch", "Implementation Planning"],
        youtubeVideoId: "7wa4Ey_tCCE",
        youtubeUrl: "https://www.youtube.com/watch?v=7wa4Ey_tCCE",
        videoTitle: "Antigravity + Stitch MCP: AI Agents That Build Complete Websites",
        videoDescription:
          "Shows bridging Google Stitch UI designs into Antigravity via MCP so layout intent translates cleanly into modular React code.",
        videoCreator: "Code A Program",
        learningObjectives: [
          "Generate and critique multiple visual variants rapidly in Google Stitch",
          "Extract layout hierarchy, color roles, and section rhythm into a concrete component plan",
        ],
        noteSections: [
          {
            heading: "Stitch for Rapid Spatial Exploration",
            body: "Google Stitch accelerates early ideation: explore three contrasting editorial directions in 15 minutes (brutalist grid vs atmospheric dark studio vs warm print gallery) before committing React engineering hours.",
            takeaway: "Use Stitch to converge on bold layout composition quickly, then port into clean React components.",
          },
          {
            heading: "Turning Visual References into Engineering Plans",
            body: "Before coding any reference UI, decompose it into: (a) Data schema, (b) Static vs interactive client leaves, (c) Scroll/hover choreography, and (d) Responsive column behavior.",
            codeSnippet: `// Reference -> Implementation Plan Checklist\n1. Token Map: Background, elevated cards, accent, fonts\n2. Component Tree: Navbar -> Hero3D -> BentoShowcase -> Timeline -> Footer\n3. Motion Triggers: Viewport entry vs continuous scroll scrub\n4. Assets: Interactive R3F/Spline canvas + crisp typography`,
            takeaway: "Decomposing layout into data, tokens, and component tree prevents brittle spaghetti JSX.",
          },
        ],
        bestPractices: [
          "Never treat raw exported HTML from any UI generator as finished production code—refactor into clean semantic React + Tailwind tokens.",
        ],
        commonMistakes: [
          {
            mistake: "Leaving hardcoded inline hex values and fixed pixel widths from rapid prototypes",
            whyItHappens: "Shipping Stitch draft markup untouched.",
            fix: "Normalize colors into semantic CSS custom properties and responsive Tailwind grids.",
          },
        ],
        realWorldExamples: [
          { siteName: "Google Stitch", url: "https://stitch.withgoogle.com/", note: "AI UI ideation & design-to-code bridge." },
        ],
        practicalExercise: {
          title: "Reference-to-Component Architecture Plan",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Decompose a Stitch UI concept into a clean React component hierarchy and prop contract.",
          instructions: [
            "Sketch or generate a hero + 3-section studio landing layout.",
            "Map every visual block to TypeScript component names, props, and interactive motion hooks.",
          ],
          expectedOutput: "Component Tree & Props Architecture Blueprint.",
          hints: ["Separate static layout containers from animated client islands."],
        },
        knowledgeCheck: {
          question: "What critical engineering step comes right after generating a visual layout in Google Stitch?",
          options: [
            "Shipping inline hardcoded pixels without responsive rules",
            "Translating the layout into tokenized React components, semantic landmarks, and responsive breakpoints",
            "Deleting all TypeScript interfaces",
            "Embedding raster screenshots instead of HTML text",
          ],
          correctIndex: 1,
          explanation: "Converting generated visuals into structured components preserves maintainability and accessibility.",
        },
        lessonQuiz: [
          {
            id: "q-cw-2-3a",
            prompt: "Why decompose a UI reference into data models and component boundaries before coding?",
            options: [
              "To duplicate markup across files",
              "To make sections reusable, data-driven, and clean to animate independently",
              "To increase CSS specificity wars",
              "To bypass keyboard accessibility",
            ],
            correctIndex: 1,
            explanation: "Data-driven modular components let you reuse motion primitives cleanly across the whole site.",
          },
        ],
        resources: [
          { id: "res-cw-2-3", title: "Google Stitch Experiment", provider: "Google Labs", url: "https://stitch.withgoogle.com/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-2-4",
        sortOrder: 4,
        title: "Prompt Engineering, Agentic Builds & AI Debugging Loops",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Write crisp engineering prompts that eliminate generic 'AI slop' layouts, steer debugging sessions with minimal reproductions, and refactor repetitive code cleanly.",
        skills: ["Prompt Engineering", "AI Debugging & Refactoring"],
        youtubeVideoId: "SK_sSNyJ758",
        youtubeUrl: "https://www.youtube.com/watch?v=SK_sSNyJ758",
        videoTitle: "Google Stitch + AntiGravity: Build AI Websites FREE (Full Workflow)",
        videoDescription:
          "Walkthrough demonstrating structured prompting, iterative UI refinement, and end-to-end site execution.",
        videoCreator: "Eric Tech",
        learningObjectives: [
          "Replace generic prompts with concrete typography, surface, spacing, and interaction directives",
          "Debug build and runtime errors systematically by supplying exact stack traces and minimal reproductions",
        ],
        noteSections: [
          {
            heading: "Defeating Generic AI Aesthetics",
            body: "Without explicit constraints, AI defaults to purple neon gradients, identical 3-card grids, centered boilerplate, and rounded pill clutter. Break out by specifying editorial grids, exact type contrast, restrained single accents, and bespoke interactive mechanics.",
            codeSnippet: `// Contrast: Weak vs Precision Prompt\n// WEAK: "Build a cool agency website with animations"\n// STRONG: "Build an editorial architecture studio hero using Plus Jakarta Sans,\n// asymmetric 8/4 grid, obsidian #090909 surface, hairline borders,\n// GSAP character stagger reveal on mount, and zero pill tags."`,
            takeaway: "Specificity in aesthetic rules eliminates generic AI templates immediately.",
          },
          {
            heading: "Systematic AI Debugging & Refactoring",
            body: "When debugging, paste the exact compiler/runtime error, the state transition causing it, and the relevant file snippet. Ask for root cause identification before patching—never let an agent hide errors inside broad try/catch swallows.",
            takeaway: "Diagnose root causes first; refactor repeated motion or UI patterns into reusable hooks/primitives.",
          },
        ],
        bestPractices: [
          "Request focused refactors targeting concrete smells: duplicated animation setups, prop drilling, or mixed server/client imports.",
        ],
        commonMistakes: [
          {
            mistake: "Stacking band-aid patches on top of broken state hooks",
            whyItHappens: "Asking AI 'just make error go away' instead of fixing stale closure or SSR hydration mismatches.",
            fix: "Share the minimal failing component and trace React lifecycle / Three.js cleanup properly.",
          },
        ],
        realWorldExamples: [
          { siteName: "Prompt Engineering Guide", url: "https://www.promptingguide.ai/", note: "Structured constraint & context patterns." },
        ],
        practicalExercise: {
          title: "Refactor Generic Section to Studio Craft",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Rewrite a bland prompt and component output into a crisp editorial layout with reusable React props.",
          instructions: [
            "Identify three generic visual traits (excess pill badges, flat spacing, static layout).",
            "Write a precision refactor prompt enforcing asymmetric columns, tabular metrics, and semantic controls.",
          ],
          expectedOutput: "Before/after prompt comparison + refactored clean TSX component.",
          hints: ["Always check hover and focus states on every interactive surface."],
        },
        knowledgeCheck: {
          question: "Which prompt habit produces bespoke, studio-grade UI rather than generic templates?",
          options: [
            "Using adjectives like 'modern' and 'sleek' alone",
            "Specifying exact grid ratios, font voice pairs, color contrast rules, and explicit layout anti-patterns to avoid",
            "Asking for maximum possible glowing shadows",
            "Omitting mobile breakpoint details",
          ],
          correctIndex: 1,
          explanation: "Concrete spatial, typographic, and interaction constraints steer models toward intentional craft.",
        },
        lessonQuiz: [
          {
            id: "q-cw-2-4a",
            prompt: "What is the safest debugging habit when working with AI coding agents?",
            options: [
              "Suppress console errors and bypass strict TypeScript rules",
              "Supply exact reproduction steps and stack traces, verify root cause, then re-run lint & build",
              "Delete failing test assertions",
              "Disable ESLint",
            ],
            correctIndex: 1,
            explanation: "Root-cause diagnosis plus automated verification ensures bugs stay fixed permanently.",
          },
        ],
        resources: [
          { id: "res-cw-2-4", title: "Google AI Prompting Strategies", provider: "Google AI", url: "https://ai.google.dev/gemini-api/docs/prompting-strategies", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-2-5",
        sortOrder: 5,
        title: "Reviewing Generated Code & GitHub Workflows for AI Projects",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Never ship code you cannot explain line by line. Audit security, React lifecycle cleanup, memory leaks in 3D/animation hooks, and manage clean atomic GitHub commits and PRs.",
        skills: ["Code Review", "GitHub Workflows", "Agentic Workflows"],
        youtubeVideoId: "wlpBCazAY9Q",
        youtubeUrl: "https://www.youtube.com/watch?v=wlpBCazAY9Q",
        videoTitle: "AI-Assisted Coding Tutorial – OpenClaw, GitHub Copilot, Claude Code, CodeRabbit, Gemini CLI",
        videoDescription:
          "Deep dive into agentic toolchains paired with automated PR review, code comprehension, and clean Git hygiene.",
        videoCreator: "freeCodeCamp.org",
        learningObjectives: [
          "Audit generated React hooks for cleanup leaks (GSAP context, WebGL disposal, event listeners)",
          "Maintain atomic Git branches, meaningful commit messages, and clean README documentation",
        ],
        noteSections: [
          {
            heading: "Five-Point Audit Before Every Commit",
            body: "Before committing any AI-assisted block: (1) Can you explain how state flows? (2) Are useEffect listeners/animations disposed on unmount? (3) Are there zero hardcoded API keys or unsafe innerHTML? (4) Do interactive controls work via keyboard? (5) Do build + lint pass cleanly?",
            codeSnippet: `// Always verify GSAP / listener cleanup in generated React code!\nuseEffect(() => {\n  const ctx = gsap.context(() => {\n    gsap.from(".reveal-item", { y: 24, opacity: 0, stagger: 0.08 });\n  }, containerRef);\n  return () => ctx.revert(); // Prevents double-mount ghosts!\n}, []);`,
            takeaway: "You own every bug shipped in your repository—understand lifecycle and cleanup thoroughly.",
          },
        ],
        bestPractices: [
          "Keep commits small and scoped (feat: hero 3d scene, fix: mobile nav overflow, chore: optimize glb asset) rather than one giant commit.",
        ],
        commonMistakes: [
          {
            mistake: "Missing WebGL or GSAP cleanup in React StrictMode double-mounts",
            whyItHappens: "Generated tutorials sometimes omit ctx.revert() or renderer.dispose().",
            fix: "Always inspect useEffect return cleanup functions before committing.",
          },
        ],
        realWorldExamples: [
          { siteName: "Conventional Commits", url: "https://www.conventionalcommits.org/", note: "Clean readable commit history standard." },
        ],
        practicalExercise: {
          title: "Audit & PR Readiness Checklist",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Inspect an AI-generated React effect for memory/cleanup gaps and commit structured GitHub history.",
          instructions: [
            "Spot why an uncleaned window scroll listener or missing gsap.context().revert() leaks under route navigation.",
            "Write the corrected cleanup hook and draft a professional GitHub README architecture summary.",
          ],
          expectedOutput: "Leak-free cleanup pattern + clean README & commit message checklist.",
          hints: ["React 18/19 StrictMode mounts effects twice in dev—clean hooks survive this seamlessly."],
        },
        knowledgeCheck: {
          question: "Why must you personally understand every generated hook before pushing to GitHub?",
          options: [
            "Because Git rejects readable code",
            "Because subtle lifecycle leaks, security flaws, and accessibility breaks only surface when engineers audit state and cleanup",
            "Because AI automatically manages your Vercel secrets",
            "So commits contain fewer lines",
          ],
          correctIndex: 1,
          explanation: "Understanding generated code lets you catch lifecycle leaks, edge cases, and security flaws before review.",
        },
        lessonQuiz: [
          {
            id: "q-cw-2-5a",
            prompt: "What happens if an AI-generated Three.js or GSAP hook omits unmount cleanup?",
            options: [
              "GPU memory leaks, orphaned event listeners, and duplicated timeline animations accumulate on route changes",
              "The site loads 2x faster",
              "Tailwind automatically removes unused classes",
              "Browser frame rate locks at 120fps",
            ],
            correctIndex: 0,
            explanation: "Proper cleanup prevents orphaned WebGL contexts, timers, and listeners across navigation.",
          },
        ],
        resources: [
          { id: "res-cw-2-5", title: "GitHub Docs: About Pull Requests", provider: "GitHub", url: "https://docs.github.com/en/pull-requests", duration: "15 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-2",
      title: "Module 2 Check: AI-Powered Website Development",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-2-1",
          prompt: "How do senior creative engineers pair Google Stitch and Google Antigravity effectively?",
          options: [
            "Paste random prompts without design direction",
            "Explore direction in Stitch, write a scoped component/token plan, build modularly in Antigravity, and verify in real browsers",
            "Skip code review completely",
            "Deploy prototype drafts with hardcoded inline widths",
          ],
          correctIndex: 1,
          explanation: "Structured planning, design tokens, and deliberate review unlock fast high-craft AI builds.",
        },
        {
          id: "mq-cw-2-2",
          prompt: "Which item MUST be verified on every AI-generated animated component before committing?",
          options: [
            "Effect cleanup (revert/dispose), keyboard accessibility, and strict TypeScript safety",
            "Using <div> instead of buttons",
            "Ignoring ESLint warnings",
            "Adding console.log traces on mousemove",
          ],
          correctIndex: 0,
          explanation: "Cleanup safety, TypeScript discipline, and keyboard access separate production engineering from disposable demos.",
        },
      ],
    },
  },
  {
    id: "mod-cw-3",
    sortOrder: 3,
    title: "Module 3: Modern React Development",
    summary:
      "Architect composable creative React sections, state-driven interactive UI, React Router animated transitions, Motion/Framer Motion physics, reusable animation wrappers, and external creative library integration.",
    estimatedMinutes: 230,
    skills: ["Modern React", "Framer Motion", "React Router", "Component Architecture"],
    learningOutcomes: [
      "Structure reusable page sections cleanly with typed props, hooks, and predictable state",
      "Orchestrate smooth route & modal transitions with React Router and Motion AnimatePresence",
      "Build a reusable library of motion primitives and safely wrap external imperative JS libraries",
    ],
    lessons: [
      {
        id: "les-cw-3-1",
        sortOrder: 1,
        title: "React Fundamentals, Reusable Sections, Props, State & Hooks",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Design expressive, data-driven creative web sections powered by clean React components, discriminated TypeScript props, useState, useRef, and useEffect boundaries.",
        skills: ["Modern React", "Component Architecture"],
        youtubeVideoId: "rTvOSxQw-f4",
        youtubeUrl: "https://www.youtube.com/watch?v=rTvOSxQw-f4",
        videoTitle: "Fullstack React JS, Tailwind CSS, and Vite Project Tutorial",
        videoDescription:
          "Hands-on walkthrough building structured React components with clean props, hooks state, and Tailwind styling inside Vite.",
        videoCreator: "TubeGuruji",
        learningObjectives: [
          "Model creative website sections as declarative, reusable TSX components",
          "Choose useState vs useRef intentionally so 60fps pointer coordinates do not trigger excessive React re-renders",
        ],
        noteSections: [
          {
            heading: "Refs for 60fps Coordinates, State for UI Milestones",
            body: "Never store high-frequency mouse X/Y coordinates or scroll offsets in React useState during animations—re-rendering an entire section tree 60 times a second crushes smoothness. Keep transient animation values in useRef or MotionValues, reserving useState for discrete UI transitions (active tab, modal open, selected case study).",
            codeSnippet: `// High-Craft Pattern: Motion/Ref instead of useState on every frame\nconst pointerRef = useRef({ x: 0, y: 0 });\n\nconst handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {\n  const rect = e.currentTarget.getBoundingClientRect();\n  pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };\n};`,
            takeaway: "Keep 60fps pointer/scroll math outside React reconciliation via refs or MotionValues.",
          },
        ],
        bestPractices: [
          "Compose flexible section shells supporting clean slot/children props rather than duplicating 5 nearly identical showcase cards.",
        ],
        commonMistakes: [
          {
            mistake: "Calling setState inside requestAnimationFrame or scroll listeners",
            whyItHappens: "Confusing declarative state with 60fps animation loops.",
            fix: "Drive transforms via MotionValue, GSAP timelines, or mutable useRef inside canvas loops.",
          },
        ],
        realWorldExamples: [
          { siteName: "React Docs: Referencing Values with Refs", url: "https://react.dev/learn/referencing-values-with-refs", note: "Canonical pattern for non-rendering mutable values." },
        ],
        practicalExercise: {
          title: "Build a Reusable SplitFeatureSection Component",
          difficulty: "Guided",
          estimatedMinutes: 25,
          objective: "Create a data-driven creative section accepting index, title, narrative copy, accent alignment, and media slot.",
          instructions: [
            "Define a strict TypeScript interface for SplitSectionProps.",
            "Support alternating left/right composition and interactive hover state via CSS/pointer handlers.",
          ],
          expectedOutput: "Clean reusable section component handling multiple data entries cleanly.",
          hints: ["Use ReactNode slots so either 3D scenes or interactive charts plug in seamlessly."],
        },
        knowledgeCheck: {
          question: "Why should raw 60fps mouse-tracking coordinates stay in useRef or MotionValue instead of useState?",
          options: [
            "useState is deprecated in React 19",
            "Updating React state every frame triggers redundant Virtual DOM reconciliations and causes frame drops",
            "useRef automatically persists to Firestore",
            "Browser mousemove events cannot pass clientX",
          ],
          correctIndex: 1,
          explanation: "Bypassing React re-renders during frame-by-frame motion preserves silky 60fps responsiveness.",
        },
        lessonQuiz: [
          {
            id: "q-cw-3-1a",
            prompt: "When IS useState the right hook in a creative UI?",
            options: [
              "Inside a per-frame animation loop",
              "For discrete user choices like selected project tab, active navigation drawer, or modal visibility",
              "For storing raw pixel deltas every 16ms",
              "For reading environment secrets",
            ],
            correctIndex: 1,
            explanation: "State transitions reflect semantic application mode changes, not high-frequency frame coordinates.",
          },
        ],
        resources: [
          { id: "res-cw-3-1", title: "React Official Docs: Managing State", provider: "React", url: "https://react.dev/learn/managing-state", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-3-2",
        sortOrder: 2,
        title: "React Router & Seamless Animated Page Transitions",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Wire multi-view creative experiences with React Router and orchestrate fluid page transitions using location keys, AnimatePresence, and shared layout choreography.",
        skills: ["React Router", "Page Transitions"],
        youtubeVideoId: "0Q5a9ta5m0s",
        youtubeUrl: "https://www.youtube.com/watch?v=0Q5a9ta5m0s",
        videoTitle: "Beginners React Page Transitions Tutorial - Framer Motion & React Router",
        videoDescription:
          "Clean walkthrough connecting React Router useLocation with AnimatePresence exit/enter route transitions.",
        videoCreator: "Code Complete",
        learningObjectives: [
          "Bind React Router useLocation pathname keys to AnimatePresence for smooth exit and enter phases",
          "Reset scroll position predictably without clashing with exit animations",
        ],
        noteSections: [
          {
            heading: "Synchronizing Route Exit & Entry",
            body: "Without AnimatePresence and a keyed <Routes location={location} key={location.pathname}>, React unmounts outgoing pages instantaneously. Keyed wrappers let subtle shutter wipes or cross-dissolves finish cleanly.",
            codeSnippet: `<AnimatePresence mode="wait">\n  <Routes location={location} key={location.pathname}>\n    <Route path="/" element={<PageCurtain><StudioHome /></PageCurtain>} />\n    <Route path="/work/:slug" element={<PageCurtain><CaseStudy /></PageCurtain>} />\n  </Routes>\n</AnimatePresence>`,
            takeaway: "Use mode=\"wait\" and short (250–380ms) snappy easing so transitions feel crisp, never sluggish.",
          },
        ],
        bestPractices: [
          "Keep route transition durations concise (<400ms) and disable curtain locks when prefers-reduced-motion is enabled.",
        ],
        commonMistakes: [
          {
            mistake: "Missing key={location.pathname} inside AnimatePresence",
            whyItHappens: "React cannot detect route changes for exit orchestration unless keyed.",
            fix: "Pass both location={location} and key={location.pathname} directly to the transitioning route container.",
          },
        ],
        realWorldExamples: [
          { siteName: "Motion Docs: AnimatePresence", url: "https://motion.dev/docs/react-animate-presence", note: "Route & modal unmount animation patterns." },
        ],
        practicalExercise: {
          title: "Build a PageTransition Wrapper",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Create a reusable PageTransition wrapper supporting reduced motion and crisp 320ms transitions.",
          instructions: [
            "Read useReducedMotion() inside your wrapper.",
            "Animate subtle vertical lift + opacity fade cleanly on mount and unmount.",
          ],
          expectedOutput: "Clean transitioning route layout respecting reduced motion.",
          hints: ["Scroll top on transition onExitComplete rather than abruptly mid-fade."],
        },
        knowledgeCheck: {
          question: "Why does AnimatePresence need key={location.pathname} when wrapping React Router views?",
          options: [
            "It enables CSS grid columns",
            "React relies on unique keys to detect when a previous view is unmounting and run its exit variant",
            "It caches network responses",
            "It compiles Tailwind classes",
          ],
          correctIndex: 1,
          explanation: "Without a changing key, React mutates in place and AnimatePresence never fires exit animations.",
        },
        lessonQuiz: [
          {
            id: "q-cw-3-2a",
            prompt: "What happens if page transitions take 1.8 seconds on every link click?",
            options: [
              "Navigation feels unresponsive and punishes repeat visitors",
              "SEO rankings jump automatically",
              "Bundle size shrinks",
              "Accessibility improves",
            ],
            correctIndex: 0,
            explanation: "Snappy 250–400ms transitions feel elevated; slow curtains annoy users.",
          },
        ],
        resources: [
          { id: "res-cw-3-2", title: "React Router Guides", provider: "React Router", url: "https://reactrouter.com/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-3-3",
        sortOrder: 3,
        title: "Motion (Framer Motion) Physics, Gestures & Complex UI",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Craft tactile hover micro-interactions, layout animations (layoutId), spring physics, and interactive drawers/tabs that make creative React apps feel alive.",
        skills: ["Framer Motion", "Interactive Interfaces"],
        youtubeVideoId: "JALCoY9MQg8",
        youtubeUrl: "https://www.youtube.com/watch?v=JALCoY9MQg8",
        videoTitle: "Framer Motion Tutorial – Master React Animations (Beginner to Advanced)",
        videoDescription:
          "Comprehensive coverage of Motion primitives, spring physics, gesture props (whileHover/whileTap), and viewport reveals.",
        videoCreator: "Sheryians Coding School",
        learningObjectives: [
          "Tune spring stiffness, damping, and mass for weighted studio feel",
          "Share fluid indicator transitions across tabs using layoutId",
        ],
        noteSections: [
          {
            heading: "Spring Physics & Shared Layout Indicators",
            body: "Linear easing feels robotic. Springs model physical momentum, reacting naturally when interrupted mid-flight. Combine Motion layoutId on active navigation underlines or bento selectors for effortless spatial continuity.",
            codeSnippet: `<button onClick={() => setActiveTab(tab.id)} className="relative px-4 py-2">\n  {activeTab === tab.id && (\n    <motion.span\n      layoutId="studio-active-tab"\n      transition={{ type: "spring", stiffness: 380, damping: 30 }}\n      className="absolute inset-0 rounded-xl bg-accent/15"\n    />\n  )}\n  <span className="relative z-10">{tab.label}</span>\n</button>`,
            takeaway: "Shared layoutId turns abrupt tab switches into continuous physical sliding indicators.",
          },
        ],
        bestPractices: [
          "Wrap top-level apps in <MotionConfig reducedMotion=\"user\"> so Motion automatically honors OS reduced-motion preferences.",
        ],
        commonMistakes: [
          {
            mistake: "Animating expensive layout properties like width, top, and margin directly on every frame",
            whyItHappens: "Forgetting GPU compositor-only transforms.",
            fix: "Stick to transform (x, y, scale, rotate) and opacity whenever possible.",
          },
        ],
        realWorldExamples: [
          { siteName: "Motion.dev Showcase", url: "https://motion.dev/", note: "Official Motion for React examples." },
        ],
        practicalExercise: {
          title: "Interactive Studio Tab Bar with layoutId",
          difficulty: "Applied",
          estimatedMinutes: 20,
          objective: "Implement a keyboard-accessible tab list where active highlight glides smoothly via Motion layoutId.",
          instructions: [
            "Render native <button role=\"tab\"> controls with aria-selected.",
            "Animate the background highlight using layoutId and balanced spring physics.",
          ],
          expectedOutput: "Crisp physical tab indicator transition across categories.",
          hints: ["Place relative z-10 on button labels so the animated indicator sits behind text."],
        },
        knowledgeCheck: {
          question: "Which Motion prop automatically slides an active underline smoothly from one clicked tab button to another?",
          options: ["tabIndex", "layoutId", "dragConstraints", "willChange"],
          correctIndex: 1,
          explanation: "Sharing the same layoutId triggers automatic FLIP interpolation between old and new element bounds.",
        },
        lessonQuiz: [
          {
            id: "q-cw-3-3a",
            prompt: "Which CSS properties animate purely on the GPU compositor without triggering expensive layout reflows?",
            options: [
              "transform (x, y, scale, rotate) and opacity",
              "width, height, and marginTop",
              "borderWidth and fontSize",
              "paddingLeft and top",
            ],
            correctIndex: 0,
            explanation: "Transforms and opacity avoid expensive layout and paint passes.",
          },
        ],
        resources: [
          { id: "res-cw-3-3", title: "Motion for React Documentation", provider: "Motion", url: "https://motion.dev/docs/react-quick-start", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-3-4",
        sortOrder: 4,
        title: "Managing Complex Interactive States, Modals & Overlays",
        lessonType: "video",
        durationLabel: "40 min",
        summary:
          "Engineer accessible interactive modals, project lightboxes, and filterable bento workspaces with focus management, Escape handling, and spring presence.",
        skills: ["Interactive Interfaces", "Framer Motion"],
        youtubeVideoId: "SuqU904ZHA4",
        youtubeUrl: "https://www.youtube.com/watch?v=SuqU904ZHA4",
        videoTitle: "Springy Animated Modals // Framer Motion & React Tutorial for Beginners",
        videoDescription:
          "Crisp tutorial demonstrating AnimatePresence overlays, backdrop click-away, and calibrated spring curves.",
        videoCreator: "Fireship",
        learningObjectives: [
          "Coordinate backdrop blur, Escape key closure, and AnimatePresence exit timing cleanly",
          "Avoid prop-drilling dialog states across deeply nested sections",
        ],
        noteSections: [
          {
            heading: "Accessible Motion Overlays",
            body: "Creative lightboxes and detail drawers must feel instant yet accessible: trap focus cleanly or handle Escape keys, prevent background scroll lock bugs, and stop propagation inside the modal card so clicks on content don't dismiss the dialog.",
            codeSnippet: `<AnimatePresence>\n  {open && (\n    <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>\n      <motion.div initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 12 }} onClick={(e) => e.stopPropagation()}>\n        {children}\n      </motion.div>\n    </motion.div>\n  )}\n</AnimatePresence>`,
            takeaway: "AnimatePresence must stay mounted OUTSIDE the conditional {open && ...} check to animate exits.",
          },
        ],
        bestPractices: [
          "Always place AnimatePresence outside the conditional JSX expression—never inside the unmounting child.",
        ],
        commonMistakes: [
          {
            mistake: "Putting <AnimatePresence> inside the modal component that conditionally returns null",
            whyItHappens: "If the parent stops rendering the modal component, AnimatePresence unmounts immediately too.",
            fix: "Keep <AnimatePresence>{isOpen && <Modal />}</AnimatePresence> in the parent.",
          },
        ],
        realWorldExamples: [
          { siteName: "Radix UI Dialog + Motion", url: "https://www.radix-ui.com/primitives/docs/components/dialog", note: "Production-grade accessible overlay semantics." },
        ],
        practicalExercise: {
          title: "Case Study Lightbox Drawer",
          difficulty: "Applied",
          estimatedMinutes: 20,
          objective: "Build a dismissible Case Study Detail modal supporting Escape key dismissal and smooth exit animation.",
          instructions: [
            "Add keydown Escape listener in useEffect when open is true.",
            "Wrap modal content with AnimatePresence backdrop + scale spring.",
          ],
          expectedOutput: "Crisp modal drawer working seamlessly via mouse click and Escape key.",
          hints: ["Clean up window keydown listener on unmount."],
        },
        knowledgeCheck: {
          question: "Where must <AnimatePresence> sit so exit animations execute properly when a modal closes?",
          options: [
            "Outside the conditional `{isOpen && <Modal />}` expression",
            "Inside `return null` branch",
            "Inside index.html <head>",
            "Inside global CSS",
          ],
          correctIndex: 0,
          explanation: "AnimatePresence must remain mounted around the conditional child to intercept unmounting.",
        },
        lessonQuiz: [
          {
            id: "q-cw-3-4a",
            prompt: "Why call e.stopPropagation() on the inner dialog surface when the backdrop has onClick={closeModal}?",
            options: [
              "So clicking inside modal buttons/text does not bubble up and accidentally close the modal",
              "To speed up CSS rendering",
              "To disable keyboard focus",
              "To hide scrollbars",
            ],
            correctIndex: 0,
            explanation: "Click events bubble to parent backdrops unless stopped cleanly on the dialog card.",
          },
        ],
        resources: [
          { id: "res-cw-3-4", title: "WAI-ARIA Modal Dialog Pattern", provider: "W3C", url: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-3-5",
        sortOrder: 5,
        title: "Reusable Animation Primitives & External Libraries",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Encapsulate repeat entrance masks, magnetic hover buttons, and third-party libraries (Spline, Lenis, GSAP, Three.js) inside resilient, SSR-safe React wrapper primitives.",
        skills: ["Component Architecture", "Reusable Animation Components"],
        youtubeVideoId: "FMA79Lnzefc",
        youtubeUrl: "https://www.youtube.com/watch?v=FMA79Lnzefc",
        videoTitle: "Framer Motion Basics: Getting Started with React Animations | EP - 1",
        videoDescription:
          "Structured component-level approach to building clean, reusable animation wrappers in modern React projects.",
        videoCreator: "Manu Arora",
        learningObjectives: [
          "Create reusable <RevealMask>, <MagneticAction>, and <StaggerGrid> primitives",
          "Safely wrap browser-only external libraries using dynamic imports and lifecycle guards",
        ],
        noteSections: [
          {
            heading: "Packaging Motion Craft Into Primitives",
            body: "Instead of pasting identical initial/whileInView objects across 30 files, build clean primitives like <MaskedTextReveal> or <MagneticButton>. When your design director updates easing across the site, editing one file updates everything consistently.",
            codeSnippet: `export function RevealBlock({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {\n  return (\n    <motion.div\n      initial={{ opacity: 0, y: 18 }}\n      whileInView={{ opacity: 1, y: 0 }}\n      viewport={{ once: true, amount: 0.2 }}\n      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}\n    >\n      {children}\n    </motion.div>\n  );\n}`,
            takeaway: "Centralized animation primitives guarantee sitewide motion coherence and rapid tuning.",
          },
          {
            heading: "Integrating External Imperative Libraries Safely",
            body: "External libraries touching window/document or WebGL (GSAP, Lenis, Spline, OGL) belong strictly inside 'use client' boundaries with mount checks or lazy imports so server rendering never crashes on missing DOM APIs.",
            takeaway: "Isolate DOM/WebGL libraries inside clean client wrapper components with disposal hooks.",
          },
        ],
        bestPractices: [
          "Expose simple high-level props (delay, distance, disabled) on motion wrappers while encapsulating easing internals.",
        ],
        commonMistakes: [
          {
            mistake: "Importing window-touching animation plugins at module top-level inside SSR pages",
            whyItHappens: "Server environments lack window/document objects.",
            fix: "Register plugins inside useEffect or lazy-loaded client leaf components.",
          },
        ],
        realWorldExamples: [
          { siteName: "Aceternity / Magic UI Patterns", url: "https://ui.aceternity.com/", note: "Composable Motion primitives built around Tailwind slots." },
        ],
        practicalExercise: {
          title: "Build a Reusable RevealBlock & External Canvas Boundary",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Author two reusable React primitives enforcing viewport-once motion and reduced-motion safety.",
          instructions: [
            "Implement RevealBlock with once: true and custom editorial cubic-bezier easing.",
            "Document how an external Canvas library initializes cleanly inside useEffect.",
          ],
          expectedOutput: "Modular motion wrapper ready for immediate reuse.",
          hints: ["Always pass viewport={{ once: true }} on content sections so users scrolling back up aren't distracted by re-hiding copy."],
        },
        knowledgeCheck: {
          question: "Why should imperative DOM/WebGL plugins initialize inside useEffect inside client components?",
          options: [
            "To prevent server-side rendering errors when window/document do not exist and ensure clean unmount disposal",
            "Because React forbids importing npm packages otherwise",
            "To skip CSS parsing",
            "To block user scrolling",
          ],
          correctIndex: 0,
          explanation: "Client lifecycle isolation keeps SSR builds clean and guarantees leak-free teardown.",
        },
        lessonQuiz: [
          {
            id: "q-cw-3-5a",
            prompt: "Why use viewport={{ once: true }} on standard content section reveals?",
            options: [
              "Text fades in cleanly once as users explore down the page instead of popping out and distracting when scrolling back up",
              "To repeat animations endlessly",
              "To disable intersection observers",
              "To double frame time",
            ],
            correctIndex: 0,
            explanation: "Readable sections should stay visible after their initial entrance.",
          },
        ],
        resources: [
          { id: "res-cw-3-5", title: "Next.js Client Components Guide", provider: "Next.js", url: "https://nextjs.org/docs/app/building-your-application/rendering/client-components", duration: "15 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-3",
      title: "Module 3 Check: Modern React Creative Architecture",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-3-1",
          prompt: "How do you prevent mouse-tracking animations from causing jank in complex React trees?",
          options: [
            "Call useState on every pointermove pixel",
            "Keep continuous frame coordinates inside useRef or MotionValues and animate GPU transforms",
            "Reload the entire page on move",
            "Animate margin-left every millisecond",
          ],
          correctIndex: 1,
          explanation: "Mutable refs and MotionValues avoid redundant React component re-renders.",
        },
        {
          id: "mq-cw-3-2",
          prompt: "What ensures smooth exit transitions when switching between React Router views or overlays?",
          options: [
            "Wrapping keyed routes/modals in Motion AnimatePresence",
            "Using setTimeout inside CSS",
            "Forcing window.location.reload()",
            "Removing keys from dynamic children",
          ],
          correctIndex: 0,
          explanation: "AnimatePresence holds unmounting nodes until exit animations complete.",
        },
      ],
    },
  },
  {
    id: "mod-cw-4",
    sortOrder: 4,
    title: "Module 4: Spline and Interactive 3D",
    summary:
      "Design and embed real-time interactive 3D web experiences using Spline, Three.js, and React Three Fiber—mastering cameras, lighting, GLTF assets, mouse physics, and 60fps performance budgets.",
    estimatedMinutes: 245,
    skills: ["Spline 3D", "Three.js", "React Three Fiber", "3D Hero Design"],
    learningOutcomes: [
      "Understand core 3D pipeline anatomy: Scene, Camera, Meshes, Materials, and Environment Lighting",
      "Build and embed interactive Spline 3D heroes reacting smoothly to cursor movement and clicks",
      "Engineer custom React Three Fiber / Three.js scenes loading optimized GLTF models at stable 60fps",
    ],
    lessons: [
      {
        id: "les-cw-4-1",
        sortOrder: 1,
        title: "3D Concepts: Scenes, Cameras, Lights & Materials in Spline",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Grasp the core 3D web vocabulary—meshes, PBR materials (roughness, metalness, glass transmission), three-point studio lighting, and perspective camera framing—inside Spline.",
        skills: ["Spline 3D", "3D Fundamentals"],
        youtubeVideoId: "7vMRRT6nhKI",
        youtubeUrl: "https://www.youtube.com/watch?v=7vMRRT6nhKI",
        videoTitle: "Spline Tutorial for Beginners: 3D Website Crash Course",
        videoDescription:
          "Visual 3D crash course inside Spline covering primitives, studio lighting, glass materials, and interactive state triggers.",
        videoCreator: "Flux Academy",
        learningObjectives: [
          "Distinguish Diffuse, Roughness, Metalness, and Transmission material properties",
          "Frame a 3D subject cleanly using perspective vs orthographic cameras and focal length",
        ],
        noteSections: [
          {
            heading: "Lighting Makes 90% of Visual Polish",
            body: "Even a simple torus or glass monolith looks breathtaking under studio lighting: combine a warm key light casting soft shadows, a cool rim light outlining silhouettes against dark obsidian backgrounds, and a subtle HDRI environment map for realistic reflections.",
            takeaway: "Material realism comes from controlled roughness variation and rim lighting contrast, not polygon count.",
          },
        ],
        bestPractices: [
          "Leave clean unobstructed negative space on one side of your 3D camera frame where crisp HTML hero headlines sit comfortably.",
        ],
        commonMistakes: [
          {
            mistake: "Lighting scenes with harsh flat white directional light and pitch-black unlit shadows",
            whyItHappens: "Missing ambient fill or subtle environment reflections.",
            fix: "Add balanced hemisphere light or HDR environment probes so shadowed contours retain sculptural depth.",
          },
        ],
        realWorldExamples: [
          { siteName: "Spline Design Showcase", url: "https://spline.design/examples", note: "Interactive browser-native 3D material & lighting specimens." },
        ],
        practicalExercise: {
          title: "Sculpt a Studio-Lit 3D Hero Object",
          difficulty: "Guided",
          estimatedMinutes: 30,
          objective: "Compose a minimal glass/metallic geometric hero assembly with balanced key/rim lighting and interactive state.",
          instructions: [
            "Open Spline (or Three.js sandbox) and combine 2–3 sculptural forms.",
            "Set a brushed metallic base + frosted glass accent, key/rim lights, and subtle float state.",
          ],
          expectedOutput: "Crisp lit 3D composition leaving clean space for foreground typography.",
          hints: ["Lower FOV slightly (35–42deg) for cinematic editorial perspective instead of distorted 75deg wide angle."],
        },
        knowledgeCheck: {
          question: "Which material property controls how sharp or diffused reflections appear on a 3D metal or glass surface?",
          options: ["Frame rate", "Roughness", "Polygon index", "Z-index"],
          correctIndex: 1,
          explanation: "Low roughness yields mirror-sharp studio highlights; higher roughness diffuses light into satin or matte surfaces.",
        },
        lessonQuiz: [
          {
            id: "q-cw-4-1a",
            prompt: "Why use narrower perspective focal lengths (e.g. 35–42deg FOV) for product & hero shots?",
            options: [
              "To compress perspective distortion and make studio sculptures look architectural",
              "To stretch edges dramatically",
              "To disable mouse orbit",
              "To double vertex count",
            ],
            correctIndex: 0,
            explanation: "Moderate telephoto FOV eliminates wide-angle warping and enhances premium studio balance.",
          },
        ],
        resources: [
          { id: "res-cw-4-1", title: "Spline Documentation", provider: "Spline", url: "https://docs.spline.design/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-4-2",
        sortOrder: 2,
        title: "Embedding Interactive Spline Scenes Into 3D Hero Sections",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Embed Spline runtime scenes seamlessly into React & Tailwind hero layouts using lazy loading, IntersectionObserver suspension, fallback poster skeletons, and responsive positioning.",
        skills: ["Spline 3D", "3D Hero Design"],
        youtubeVideoId: "Y__tSvn9_M8",
        youtubeUrl: "https://www.youtube.com/watch?v=Y__tSvn9_M8",
        videoTitle: "Build a Stunning 3D Website with React, Tailwind & Spline | Beginner Tutorial",
        videoDescription:
          "Step-by-step React & Tailwind integration embedding an interactive Spline 3D hero component with crisp visual hierarchy.",
        videoCreator: "MiladiCode",
        learningObjectives: [
          "Lazy-load @splinetool/react-spline behind Suspense so initial HTML renders instantaneously",
          "Layer crisp foreground typography and CTA buttons above interactive canvas containers cleanly",
        ],
        noteSections: [
          {
            heading: "Progressive Hydration & Layering",
            body: "Never stall the whole React bundle waiting on a 3D runtime. Use React.lazy + Suspense around your Spline embed, position the canvas cleanly with z-0 inside a relative hero, and keep legible headline copy + CTAs sharp on z-10.",
            codeSnippet: `const Spline = React.lazy(() => import("@splinetool/react-spline"));\n\nexport function Hero3D({ sceneUrl }: { sceneUrl: string }) {\n  return (\n    <section className="relative min-h-[82vh] overflow-hidden">\n      <div className="relative z-10 max-w-2xl pt-24">...Hero Copy...</div>\n      <div className="absolute inset-0 z-0 pointer-events-auto">\n        <Suspense fallback={<div className="h-full w-full bg-background" />}>\n          <Spline scene={sceneUrl} />\n        </Suspense>\n      </div>\n    </section>\n  );\n}`,
            takeaway: "Lazy load 3D bundles and manage pointer-events cleanly so text and buttons stay responsive.",
          },
        ],
        bestPractices: [
          "Add pointer-events-none on foreground copy overlays where appropriate so users can hover the 3D scene behind whitespace while CTA buttons keep pointer-events-auto.",
        ],
        commonMistakes: [
          {
            mistake: "Letting invisible full-screen foreground wrappers block cursor tracking from reaching the Spline canvas",
            whyItHappens: "Placing opaque event-capturing layers over the entire hero.",
            fix: "Apply pointer-events-none on overlay text shells and pointer-events-auto strictly on links/buttons.",
          },
        ],
        realWorldExamples: [
          { siteName: "Spline React Integration", url: "https://github.com/splinetool/react-spline", note: "Official React runtime wrapper." },
        ],
        practicalExercise: {
          title: "Lazy-Loaded 3D Hero Architecture",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Build a split-layout Hero component pairing instant HTML typography with deferred interactive 3D canvas mounting.",
          instructions: [
            "Wrap the 3D viewport inside Suspense with a matching editorial dark gradient fallback.",
            "Test that keyboard Tab reaches the primary CTA instantaneously without waiting on canvas load.",
          ],
          expectedOutput: "Instant hero first paint with responsive interactive 3D backdrop.",
          hints: ["Disable full-page zoom capture on embedded hero canvases so normal vertical page scrolling never gets trapped."],
        },
        knowledgeCheck: {
          question: "Why wrap Spline or Three.js hero components with React.lazy + Suspense?",
          options: [
            "To delay all text rendering until the WebGL engine finishes downloading",
            "To keep initial HTML typography and CTA bundles tiny and interactive immediately while 3D streams asynchronously",
            "Because Suspense converts 3D meshes to PNGs",
            "To block mobile browsers",
          ],
          correctIndex: 1,
          explanation: "Code-splitting 3D runtimes protects First Contentful Paint and Core Web Vitals.",
        },
        lessonQuiz: [
          {
            id: "q-cw-4-2a",
            prompt: "How do you prevent an interactive hero overlay container from blocking pointer movement on the 3D canvas underneath?",
            options: [
              "Set pointer-events-none on the text layout wrapper and pointer-events-auto on clickable buttons/links",
              "Disable all links in the hero",
              "Set z-index: -100 on buttons",
              "Use position: static everywhere",
            ],
            correctIndex: 0,
            explanation: "Selective pointer-events allow smooth 3D interaction everywhere except clickable UI elements.",
          },
        ],
        resources: [
          { id: "res-cw-4-2", title: "react-spline GitHub", provider: "Spline", url: "https://github.com/splinetool/react-spline", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-4-3",
        sortOrder: 3,
        title: "Mouse Interaction, Camera Rigging & Spline Site Craft",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Connect pointer parallax, hover triggers, and React application state directly to 3D object transformations cleanly.",
        skills: ["Spline 3D", "3D Mouse Interaction"],
        youtubeVideoId: "EJxeMbDTkVI",
        youtubeUrl: "https://www.youtube.com/watch?v=EJxeMbDTkVI",
        videoTitle: "Create 3D Site with Spline and React - Full Course",
        videoDescription:
          "Full architecture tutorial hooking Spline events and responsive interactive triggers directly into React interfaces.",
        videoCreator: "DesignCode",
        learningObjectives: [
          "Bind smooth damped pointer parallax without triggering jerky snapping",
          "Trigger Spline object events programmatically from React UI controls",
        ],
        noteSections: [
          {
            heading: "Damped Interpolation (Lerp) for Tactile Motion",
            body: "Direct 1:1 mouse-to-rotation binding feels twitchy. Instead, smoothly interpolate current rotation toward target pointer rotation each frame using linear damping (lerp / damp). This gives physical weight to every camera shift.",
            codeSnippet: `// Smooth frame-rate independent damping in Three.js / R3F\nuseFrame((state, delta) => {\n  const targetX = state.pointer.y * 0.25;\n  const targetY = state.pointer.x * 0.35;\n  groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * Math.min(1, delta * 5);\n  groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * Math.min(1, delta * 5);\n});`,
            takeaway: "Multiplying damping factors by frame delta keeps motion identical on 60Hz and 120Hz displays.",
          },
        ],
        bestPractices: [
          "Keep subtle camera rigs within gentle bounds (±12° pitch/yaw) so objects never flip upside down off-screen.",
        ],
        commonMistakes: [
          {
            mistake: "Using fixed `+= 0.05` per frame without frame delta timing",
            whyItHappens: "Assumes every user screen runs at exactly 60fps.",
            fix: "Scale animation velocity using delta seconds from useFrame.",
          },
        ],
        realWorldExamples: [
          { siteName: "DesignCode 3D Landing", url: "https://designcode.io/", note: "Interactive Spline scenes triggered cleanly from React." },
        ],
        practicalExercise: {
          title: "Interactive Damped Pointer Rig",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Build a lightweight damped cursor tilt & focus response hook usable across both 3D groups and hero cards.",
          instructions: [
            "Track normalized pointer coordinates (-1 to +1).",
            "Clamp maximum tilt angle and apply smooth exponential damping.",
          ],
          expectedOutput: "Buttery weighted pointer tracking across 60Hz/120Hz displays.",
          hints: ["Always reset gently back to neutral (0, 0) when pointer leaves the container."],
        },
        knowledgeCheck: {
          question: "Why scale interpolation speed inside useFrame by frame delta?",
          options: [
            "So animations move at the same real-world speed on both 60Hz laptops and 120Hz ProMotion screens",
            "To double GPU wattage",
            "Because delta turns WebGL into SVG",
            "To ignore pointer coordinates",
          ],
          correctIndex: 0,
          explanation: "Delta-normalized motion stays visually identical across different monitor refresh rates.",
        },
        lessonQuiz: [
          {
            id: "q-cw-4-3a",
            prompt: "Why avoid letting an embedded hero canvas hijack wheel scrolling for 3D zoom?",
            options: [
              "Users expect normal vertical mouse-wheel scrolling down the page; hijacking wheel zoom traps navigation",
              "Three.js cannot render zoom",
              "OrbitControls breaks CSS grid",
              "Canvas blur disappears",
            ],
            correctIndex: 0,
            explanation: "Always pass enableZoom={false} on decorative or hero 3D embeds unless the canvas is an isolated full-app CAD tool.",
          },
        ],
        resources: [
          { id: "res-cw-4-3", title: "Three.js MathUtils.damp", provider: "Three.js", url: "https://threejs.org/docs/#api/en/math/MathUtils", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-4-4",
        sortOrder: 4,
        title: "Three.js Fundamentals & React Three Fiber (R3F)",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Transition from visual design tools to full programmatic control with Three.js and React Three Fiber—writing declarative meshes, lights, Drei helpers, and state-driven animations in JSX.",
        skills: ["Three.js", "React Three Fiber"],
        youtubeVideoId: "vTfMjI4rVSI",
        youtubeUrl: "https://www.youtube.com/watch?v=vTfMjI4rVSI",
        videoTitle: "React Three Fiber (R3F) - The Basics",
        videoDescription:
          "Clear visual explanation of R3F Canvas, JSX scene graphs, materials, useFrame loops, and Drei ecosystem helpers.",
        videoCreator: "rithmic",
        learningObjectives: [
          "Structure a declarative React Three Fiber <Canvas> with controlled DPR and camera props",
          "Combine @react-three/drei helpers (Float, Environment, Lightformer) with React state",
        ],
        noteSections: [
          {
            heading: "Declarative 3D Scene Graphs in React",
            body: "React Three Fiber reconciles Three.js objects directly via JSX without extra runtime overhead. Components compose lighting rigs, materials, and animated sculptures with the exact React architecture you already use for UI.",
            codeSnippet: `<Canvas dpr={[1, 2]} camera={{ position: [0, 0.5, 4.5], fov: 38 }}>\n  <color attach="background" args={["#09090b"]} />\n  <ambientLight intensity={0.35} />\n  <directionalLight position={[4, 6, 4]} intensity={1.8} />\n  <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.6}>\n    <SculptureMesh />\n  </Float>\n</Canvas>`,
            takeaway: "Set dpr={[1, 2]} to keep crisp Retina sharpness while capping 3x/4x mobile GPU fill-rate overload.",
          },
        ],
        bestPractices: [
          "Never run heavy allocations (new THREE.Vector3()) inside useFrame—allocate scratch vectors once outside the loop.",
        ],
        commonMistakes: [
          {
            mistake: "Creating new Vector3 or Color objects 60 times a second inside useFrame",
            whyItHappens: "Causes continuous JavaScript garbage-collection micro-stutters.",
            fix: "Allocate reusable vectors via useMemo or module scope and mutate cleanly in place.",
          },
        ],
        realWorldExamples: [
          { siteName: "Pmndrs React Three Fiber Docs", url: "https://r3f.docs.pmnd.rs/", note: "Official performance and scene graph recipes." },
        ],
        practicalExercise: {
          title: "Interactive R3F Studio Sculpture",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Render an interactive R3F sculpture whose metallic accent updates cleanly from a React color swatch toggle.",
          instructions: [
            "Initialize <Canvas dpr={[1, 2]}> with key + rim lights.",
            "Wire hover scale damping using useFrame and a React state swatch toggle.",
          ],
          expectedOutput: "Crisp interactive R3F canvas integrated directly with React UI state.",
          hints: ["Always provide fallback dimensions on the Canvas parent wrapper (e.g. h-[420px] w-full)."],
        },
        knowledgeCheck: {
          question: "Why set `dpr={[1, 2]}` on a React Three Fiber <Canvas>?",
          options: [
            "It renders sharp pixels on 2x Retina displays while avoiding unnecessary 4x GPU fill overhead on ultra-dense mobile screens",
            "It disables shadows",
            "It converts 3D meshes to CSS",
            "It forces frame rate down to 15fps",
          ],
          correctIndex: 0,
          explanation: "Clamping device pixel ratio at 2 preserves clarity while saving tremendous mobile GPU power.",
        },
        lessonQuiz: [
          {
            id: "q-cw-4-4a",
            prompt: "Why allocate reusable THREE.Vector3 scratch objects outside useFrame?",
            options: [
              "Prevent garbage-collection spikes and micro-stutters during 60fps animation loops",
              "Vector3 is immutable",
              "R3F fails to compile otherwise",
              "To increase bundle size",
            ],
            correctIndex: 0,
            explanation: "Zero per-frame heap allocation keeps 3D render loops silky smooth.",
          },
        ],
        resources: [
          { id: "res-cw-4-4", title: "React Three Fiber Docs", provider: "Poimandres", url: "https://r3f.docs.pmnd.rs/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-4-5",
        sortOrder: 5,
        title: "Loading 3D Models, Environment Lighting & 60fps Optimization",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Compress and stream GLTF/GLB assets with Draco & gltfjsx, light scenes cleanly with procedural Lightformers, and budget draw calls for effortless mobile smoothness.",
        skills: ["GLTF Optimization", "React Three Fiber", "Performance"],
        youtubeVideoId: "52sTNIJs78A",
        youtubeUrl: "https://www.youtube.com/watch?v=52sTNIJs78A",
        videoTitle: "React Three Fiber/Three.js Tutorial for Beginners | Awwwards Style Website | Gsap, ScrollControls",
        videoDescription:
          "Studio workflow integrating GLTF models, R3F ScrollControls, environment reflections, and GSAP transitions.",
        videoCreator: "Reece Sugars",
        learningObjectives: [
          "Compress bloated 20MB Blender exports into sub-1.5MB Draco/Meshopt GLB assets",
          "Optimize draw calls via geometry instancing and offscreen pause logic",
        ],
        noteSections: [
          {
            heading: "3D Performance Budgets for Production Sites",
            body: "Uncompressed meshes and 4K textures wreck mobile load times. Run textures through WebP/KTX2 compression (<=1024px for studio props), apply Draco/Meshopt geometry compression via gltf-transform, merge static materials to minimize draw calls, and use instancedMesh for repeated particles or grid tiles.",
            codeSnippet: `// Compress & generate typed JSX component for any GLB\nnpx @gltf-transform/cli optimize model.glb model-opt.glb --compress draco --texture-compress webp\nnpx gltfjsx model-opt.glb --types`,
            takeaway: "Keep hero GLB files under ~1.5MB total and pause heavy canvases when scrolled offscreen.",
          },
        ],
        bestPractices: [
          "Run gltf-transform before committing any .glb into /public/models so intern portfolios load rapidly on 4G connections.",
        ],
        commonMistakes: [
          {
            mistake: "Shipping 45MB raw Sketchfab models with 4K PNG textures directly on a landing hero",
            whyItHappens: "Skipping asset compression pipeline before web integration.",
            fix: "Optimize textures to <=1K WebP and apply Draco geometry compression.",
          },
        ],
        realWorldExamples: [
          { siteName: "gltf.report Optimization Tool", url: "https://gltf.report/", note: "Inspect & compress GLB draw calls and texture budgets interactively." },
        ],
        practicalExercise: {
          title: "Interactive 3D Website Hero Outcome",
          difficulty: "Challenge",
          estimatedMinutes: 35,
          objective: "Deliver Module 4 milestone: a complete interactive 3D hero section pairing crisp headline copy, responsive camera framing, and mouse-reactive 3D scene.",
          instructions: [
            "Combine Spline or R3F Canvas inside a split hero composition.",
            "Verify smooth damped mouse tracking, clean dark surface lighting, Suspense fallback, and zero horizontal overflow on 390px.",
          ],
          expectedOutput: "Interactive 3D hero section maintaining >=55fps on desktop & clean mobile fallback.",
          hints: ["Offer a graceful static preview or simpler DPR on low-power devices."],
        },
        knowledgeCheck: {
          question: "Which steps dramatically shrink 3D model load times without sacrificing hero beauty?",
          options: [
            "Using 8K uncompressed PNG textures",
            "Draco/Meshopt geometry compression paired with <=1K WebP/KTX2 textures and reduced draw calls",
            "Duplicating identical meshes inside 200 separate Mesh nodes instead of InstancedMesh",
            "Removing Suspense boundaries",
          ],
          correctIndex: 1,
          explanation: "Compression + reasonable texture dimensions + instancing transform 25MB scenes into fast web assets.",
        },
        lessonQuiz: [
          {
            id: "q-cw-4-5a",
            prompt: "What happens if an interactive 3D scene keeps rendering at max DPR continuously while scrolled 3 screens away?",
            options: [
              "Wastes mobile battery and heats up laptops unnecessarily; pausing offscreen via frameloop='demand' or visibility guards keeps pages snappy",
              "Improves Lighthouse SEO",
              "Compresses images automatically",
              "Fixes typography kerning",
            ],
            correctIndex: 0,
            explanation: "Suspending offscreen loops saves GPU power for the sections currently in view.",
          },
        ],
        resources: [
          { id: "res-cw-4-5", title: "Three.js Performance Tips", provider: "Three.js Journey", url: "https://discoverthreejs.com/tips-and-tricks/", duration: "20 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-4",
      title: "Module 4 Check: Spline & Interactive 3D Engineering",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-4-1",
          prompt: "How should a 3D hero integrate into a responsive website?",
          options: [
            "Render typography instantly with deferred 3D Suspense fallback, enable mouse response, and keep wheel scroll natural",
            "Wait 6 seconds before showing any headline text",
            "Trap mouse wheel zoom inside the full-viewport canvas",
            "Export 50MB uncompressed Blender meshes",
          ],
          correctIndex: 0,
          explanation: "Great 3D heroes elevate readability and storytelling while respecting web loading and scroll ergonomics.",
        },
        {
          id: "mq-cw-4-2",
          prompt: "Why use MathUtils/lerp damping scaled by delta in useFrame?",
          options: [
            "Produces smooth physical inertia consistent across 60Hz and 120Hz displays",
            "Turns PerspectiveCamera into OrthographicCamera",
            "Disables directional lighting",
            "Removes ambient fill",
          ],
          correctIndex: 0,
          explanation: "Delta-normalized damping makes pointer interactions feel silky regardless of monitor refresh rate.",
        },
      ],
    },
  },
];
