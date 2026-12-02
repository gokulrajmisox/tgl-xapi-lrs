import type { CourseModule } from "./types";

export const CREATIVE_WEB_MODULES_B: CourseModule[] = [
  {
    id: "mod-cw-5",
    sortOrder: 5,
    title: "Module 5: GSAP and Advanced Web Animation",
    summary:
      "Master core animation timing, GSAP timelines, ScrollTrigger pinning and parallax choreography, masked text reveals, horizontal scroll rails, and Lenis smooth scroll synchronization.",
    estimatedMinutes: 245,
    skills: ["GSAP Timelines", "ScrollTrigger", "Lenis Smooth Scroll", "Editorial Motion"],
    learningOutcomes: [
      "Build synchronized entrance and showcase choreography using GSAP timelines and gsap.context()",
      "Connect Lenis momentum scrolling seamlessly with ScrollTrigger scrubbing, parallax, and pinning",
      "Execute masked typography reveals and horizontal scroll sections without layout thrash",
    ],
    lessons: [
      {
        id: "les-cw-5-1",
        sortOrder: 1,
        title: "Principles of Motion, GSAP Fundamentals & Timelines",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Move from isolated CSS transitions to orchestrated storytelling with GSAP timelines, overlapping position parameters, crisp easing curves, and React-safe gsap.context() scopes.",
        skills: ["GSAP Timelines", "Editorial Motion"],
        youtubeVideoId: "oO8Eva13OY0",
        youtubeUrl: "https://www.youtube.com/watch?v=oO8Eva13OY0",
        videoTitle: "Make Awwwards Worthy Website Animations | Tutorial",
        videoDescription:
          "Studio-style frontend walkthrough building cohesive entrance timelines and focal GSAP easing choreography.",
        videoCreator: "DesignCourse (Gary Simon)",
        learningObjectives: [
          "Coordinate staggered multi-element reveals with GSAP timeline labels and relative offsets ('-=0.35')",
          "Select power3.out / expo.out curves for tactile editorial deceleration",
        ],
        noteSections: [
          {
            heading: "Timeline Choreography Over Disjointed Delays",
            body: "Guessing manual transition-delay percentages falls apart whenever copy length changes. GSAP timelines sequence headline masks, eyebrow lines, divider rules, and hero visuals mathematically using relative position offsets like '-=0.35'.",
            codeSnippet: `useEffect(() => {\n  const ctx = gsap.context(() => {\n    const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.75 } });\n    tl.from(".hero-word", { yPercent: 110, stagger: 0.06 })\n      .from(".hero-copy", { opacity: 0, y: 16 }, "-=0.4")\n      .from(".hero-cta", { opacity: 0, scale: 0.96 }, "-=0.35");\n  }, heroRef);\n  return () => ctx.revert();\n}, []);`,
            takeaway: "Always wrap GSAP calls in gsap.context(..., containerRef) and return () => ctx.revert() in React.",
          },
        ],
        bestPractices: [
          "Use GSAP MatchMedia (`gsap.matchMedia()`) to enable dramatic desktop choreography while keeping mobile motions lighter and honoring `(prefers-reduced-motion: reduce)`.",
        ],
        commonMistakes: [
          {
            mistake: "Calling gsap.from() without gsap.context cleanup inside React StrictMode",
            whyItHappens: "Double effect execution leaves elements stuck at opacity: 0.",
            fix: "Wrap animations in gsap.context() and clean up via ctx.revert() on unmount.",
          },
        ],
        realWorldExamples: [
          { siteName: "GSAP Learning Center", url: "https://gsap.com/docs/v3/GSAP/Timeline/", note: "Official timeline positioning and React hooks guide." },
        ],
        practicalExercise: {
          title: "Choreograph an Editorial Hero Timeline",
          difficulty: "Guided",
          estimatedMinutes: 25,
          objective: "Build a staggered masked headline reveal + CTA timeline using gsap.context().",
          instructions: [
            "Wrap words inside overflow-hidden containers so yPercent: 110 slides out seamlessly.",
            "Chain copy and media reveals with negative offset overlaps ('-=0.35').",
          ],
          expectedOutput: "Crisp synchronized entrance finishing cleanly under 1.1s.",
          hints: ["Check gsap.matchMedia() to bypass sliding distances on reduced-motion OS settings."],
        },
        knowledgeCheck: {
          question: "Why use gsap.context(() => ..., ref) with return () => ctx.revert() inside React components?",
          options: [
            "It automatically reverts inline GSAP styles and kills timelines cleanly on unmount or StrictMode re-runs",
            "It disables ScrollTrigger",
            "It compiles Tailwind utility classes",
            "It uploads logs to Firestore",
          ],
          correctIndex: 0,
          explanation: "gsap.context eliminates StrictMode animation glitches and orphaned scroll triggers.",
        },
        lessonQuiz: [
          {
            id: "q-cw-5-1a",
            prompt: "What does the timeline offset `'-=0.35'` accomplish?",
            options: [
              "Starts the animation 0.35 seconds BEFORE the previous step ends so motion flows seamlessly",
              "Delays the page by 3.5 seconds",
              "Reverses scroll direction",
              "Lowers FPS to 35",
            ],
            correctIndex: 0,
            explanation: "Overlapping timeline steps creates natural overlapping momentum rather than robotic waiting.",
          },
        ],
        resources: [
          { id: "res-cw-5-1", title: "GSAP & React Best Practices", provider: "GSAP", url: "https://gsap.com/resources/React/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-5-2",
        sortOrder: 2,
        title: "GSAP ScrollTrigger Choreography Inside React",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Master ScrollTrigger start/end anchors, scrub ratios, toggleActions, and ScrollTrigger.refresh() lifecycle discipline in single-page React applications.",
        skills: ["ScrollTrigger", "GSAP Timelines"],
        youtubeVideoId: "_hbvq1TuZs8",
        youtubeUrl: "https://www.youtube.com/watch?v=_hbvq1TuZs8",
        videoTitle: "Scroll Trigger Tutorial - Using Scroll Trigger with React",
        videoDescription:
          "Focused guide configuring GSAP ScrollTrigger inside React refs, preventing trigger leaks across routes.",
        videoCreator: "The Code Creative",
        learningObjectives: [
          "Configure trigger bounds ('top 80%', 'bottom 20%') cleanly",
          "Choose scrub smoothing vs one-shot toggleActions intentionally",
        ],
        noteSections: [
          {
            heading: "Trigger Bounds & Scrub vs Toggle",
            body: "Scrubbed animations (`scrub: 0.8`) physically tie motion progress to scroll wheel distance—perfect for parallax frames, scale transitions, and progress indicators. One-shot `toggleActions: 'play none none none'` belongs on text entrances so copy never blinks away.",
            codeSnippet: `gsap.to(".studio-showcase-frame", {\n  scale: 1,\n  borderRadius: "16px",\n  scrollTrigger: {\n    trigger: ".studio-showcase-section",\n    start: "top 85%",\n    end: "top 20%",\n    scrub: 0.8,\n  },\n});`,
            takeaway: "Use scrub for visual spatial choreography; keep text readable with crisp entrance triggers.",
          },
        ],
        bestPractices: [
          "Call ScrollTrigger.refresh() after dynamic images or fonts finish loading so trigger positions never drift.",
        ],
        commonMistakes: [
          {
            mistake: "Registering triggers against images that lack width/height or aspect-ratio reservation",
            whyItHappens: "Late image load shifts layout height downward, misaligning ScrollTrigger trigger points.",
            fix: "Always reserve explicit aspect ratios on media wrappers.",
          },
        ],
        realWorldExamples: [
          { siteName: "GSAP ScrollTrigger Docs", url: "https://gsap.com/docs/v3/Plugins/ScrollTrigger/", note: "Complete start/end syntax and scrubbing guide." },
        ],
        practicalExercise: {
          title: "Scroll-Scrubbed Media Expand Section",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Expand a centered architectural preview frame from 88% width with subtle radius to crisp full grid alignment via scrub.",
          instructions: [
            "Reserve explicit height/aspect-ratio on the frame container.",
            "Wire ScrollTrigger with scrub: 0.75 inside gsap.context().",
          ],
          expectedOutput: "Silky continuous scroll scrub expanding cleanly without layout shift.",
          hints: ["Always import and call gsap.registerPlugin(ScrollTrigger) inside the client module."],
        },
        knowledgeCheck: {
          question: "Why should containers animated by ScrollTrigger reserve explicit aspect ratios before images load?",
          options: [
            "Late height jumps invalidate precalculated trigger start and end pixel positions",
            "CSS grids ignore width otherwise",
            "ScrollTrigger fails to import",
            "Images lose color saturation",
          ],
          correctIndex: 0,
          explanation: "Stable container heights ensure ScrollTrigger math stays locked accurately across load states.",
        },
        lessonQuiz: [
          {
            id: "q-cw-5-2a",
            prompt: "When should you use `scrub: true` (or numeric scrub smoothing) vs `toggleActions`?",
            options: [
              "Scrub maps animation progress directly to scroll bar movement; toggleActions fires playback triggers cleanly at boundary crossings",
              "Scrub hides all scrollbars",
              "toggleActions runs only on mouse hover",
              "They are identical",
            ],
            correctIndex: 0,
            explanation: "Pick scrub for continuous scroll-linked transforms and toggleActions for entrance cues.",
          },
        ],
        resources: [
          { id: "res-cw-5-2", title: "ScrollTrigger Cheatsheet", provider: "GSAP", url: "https://gsap.com/docs/v3/Plugins/ScrollTrigger/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-5-3",
        sortOrder: 3,
        title: "Scroll Storytelling, Parallax Depth, Pinning & Text Reveals",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Engineer editorial pinning sections, multi-speed parallax layers, and clip-path/overflow line reveals that turn long-form landing pages into interactive showcases.",
        skills: ["ScrollTrigger", "Parallax & Pinning", "Editorial Motion"],
        youtubeVideoId: "IMmquQ1F6SA",
        youtubeUrl: "https://www.youtube.com/watch?v=IMmquQ1F6SA",
        videoTitle: "AWWWARDS Scrolltrigger Showcase Tutorial!",
        videoDescription:
          "Deep showcase breakdown covering pinned multi-card layering, parallax layering, and clean narrative reveals.",
        videoCreator: "HankTheTank",
        learningObjectives: [
          "Pin showcase stages cleanly without overflowing mobile viewports",
          "Build zero-paid-plugin line/clip-path typography reveals using overflow wrappers",
        ],
        noteSections: [
          {
            heading: "Clip-Path Reveals & Clean Pinning",
            body: "Masked typography reveals achieve gallery precision without expensive dependencies: split headings cleanly into lines or words inside `overflow-hidden` masks and translate lines from `yPercent: 105` up to `0`. For pinned sections, guarantee pinned content fits comfortably inside `100svh` so copy never gets clipped off bottom edges on compact laptops.",
            codeSnippet: `gsap.utils.toArray<HTMLElement>(".parallax-card").forEach((card, i) => {\n  const speed = i % 2 === 0 ? -40 : -80;\n  gsap.to(card, {\n    y: speed,\n    ease: "none",\n    scrollTrigger: { trigger: ".gallery-stage", start: "top bottom", end: "bottom top", scrub: true },\n  });\n});`,
            takeaway: "Use ease: 'none' on continuous scroll parallax so speed tracks user scroll velocity linearly.",
          },
        ],
        bestPractices: [
          "Disable multi-panel scroll pinning on narrow mobile viewports via gsap.matchMedia('(min-width: 768px)') so touch scrolling stays natural.",
        ],
        commonMistakes: [
          {
            mistake: "Forgetting ease: 'none' on scrubbed parallax elements",
            whyItHappens: "GSAP defaults to power1.out, causing parallax to start fast and crawl weirdly near end bounds.",
            fix: "Always pass ease: 'none' when scrubbing linear movement across scroll.",
          },
        ],
        realWorldExamples: [
          { siteName: "Studio Freight / Darkroom Showcase", url: "https://darkroom.engineering/", note: "Crisp pinning and typographic contrast." },
        ],
        practicalExercise: {
          title: "Pinned Showcase Stage with Depth Layers",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Build a 3-layer parallax + pinned editorial thesis section using gsap.matchMedia().",
          instructions: [
            "Pin stage only on screens >= 768px.",
            "Stack subtle differential scroll speeds using ease: 'none'.",
          ],
          expectedOutput: "Crisp pinned desktop narrative transitioning smoothly to natural vertical flow on mobile.",
          hints: ["Pass invalidateOnRefresh: true if container widths depend on dynamic viewport units."],
        },
        knowledgeCheck: {
          question: "Which easing function should generally be passed to linear scroll-scrubbed parallax tweens?",
          options: ["ease: 'none'", "ease: 'bounce.out'", "ease: 'elastic.inOut'", "ease: 'steps(2)'"],
          correctIndex: 0,
          explanation: "Linear 'none' easing ensures direct 1:1 correlation with scroll position without awkward stalling.",
        },
        lessonQuiz: [
          {
            id: "q-cw-5-3a",
            prompt: "Why wrap desktop pinning animations inside `gsap.matchMedia('(min-width: 768px)')`?",
            options: [
              "Compact mobile screens feel better with natural vertical stacking rather than awkward trapped pin spaces",
              "Mobile browsers disallow Tailwind CSS",
              "matchMedia compiles WebGL",
              "Pinning only works in Safari",
            ],
            correctIndex: 0,
            explanation: "Adaptive motion honors mobile touch ergonomics cleanly.",
          },
        ],
        resources: [
          { id: "res-cw-5-3", title: "GSAP matchMedia Docs", provider: "GSAP", url: "https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-5-4",
        sortOrder: 4,
        title: "Lenis Smooth Scroll, Ticker Sync & Horizontal Sections",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Eliminate jagged trackpad/mouse-wheel jumps with Lenis smooth scroll wired natively into GSAP's animation ticker, and construct fluid horizontal showcase rails.",
        skills: ["Lenis Smooth Scroll", "Horizontal Scroll", "ScrollTrigger"],
        youtubeVideoId: "-xWBvPCfXwY",
        youtubeUrl: "https://www.youtube.com/watch?v=-xWBvPCfXwY",
        videoTitle: "Smooth Scroll Website Animation with React + GSAP + Lenis",
        videoDescription:
          "Complete step-by-step React tutorial syncing Lenis momentum scroll with GSAP ScrollTrigger and horizontal showcase rails.",
        videoCreator: "Rupz Web",
        learningObjectives: [
          "Bind Lenis updates to ScrollTrigger.update and GSAP ticker lagSmoothing(0)",
          "Calculate horizontal track translation mathematically via `(track.scrollWidth - window.innerWidth)`",
        ],
        noteSections: [
          {
            heading: "The Golden Lenis + GSAP Ticker Sync",
            body: "Unlike brittle fake-scrollbar libraries that break position: sticky and native anchor links, Lenis keeps native window scroll coordinates intact while smoothing wheel inertia. Sync its loop directly inside GSAP's ticker so ScrollTrigger never lags behind by one frame.",
            codeSnippet: `useEffect(() => {\n  const lenis = new Lenis({ lerp: 0.08 });\n  lenis.on("scroll", ScrollTrigger.update);\n  const onTick = (time: number) => lenis.raf(time * 1000);\n  gsap.ticker.add(onTick);\n  gsap.ticker.lagSmoothing(0);\n  return () => {\n    gsap.ticker.remove(onTick);\n    lenis.destroy();\n  };\n}, []);`,
            takeaway: "Driving Lenis from gsap.ticker keeps scroll positions and ScrollTrigger frames mathematically locked.",
          },
        ],
        bestPractices: [
          "Disable Lenis smooth interpolation when `(prefers-reduced-motion: reduce)` matches.",
        ],
        commonMistakes: [
          {
            mistake: "Running two independent requestAnimationFrame loops (one for Lenis, one for GSAP)",
            whyItHappens: "Causes subtle 1-frame jitter on pinned sections.",
            fix: "Drive `lenis.raf` from `gsap.ticker` cleanly.",
          },
        ],
        realWorldExamples: [
          { siteName: "Lenis Smooth Scroll", url: "https://lenis.darkroom.engineering/", note: "Official Darkroom Engineering showcase & docs." },
        ],
        practicalExercise: {
          title: "Horizontal Studio Reel with Lenis + GSAP",
          difficulty: "Challenge",
          estimatedMinutes: 30,
          objective: "Implement a horizontal gallery rail that pins cleanly on desktop and translates smoothly across project cards.",
          instructions: [
            "Compute `x: () => -(track.scrollWidth - container.clientWidth)` inside a function value so resize works.",
            "Pass `invalidateOnRefresh: true` and `ease: 'none'`.",
          ],
          expectedOutput: "Zero-jitter horizontal showcase rail synced cleanly with Lenis scroll.",
          hints: ["Destroy Lenis cleanly in useEffect cleanup so modal overlays or route transitions don't conflict."],
        },
        knowledgeCheck: {
          question: "Why pass a function `x: () => -(track.scrollWidth - window.innerWidth)` to a horizontal ScrollTrigger?",
          options: [
            "When combined with `invalidateOnRefresh: true`, window resizes recompute exact track width dynamically",
            "GSAP cannot read numbers",
            "It disables horizontal padding",
            "It removes Lenis from memory",
          ],
          correctIndex: 0,
          explanation: "Function-based tween values recalculate responsive layout dimensions automatically on resize.",
        },
        lessonQuiz: [
          {
            id: "q-cw-5-4a",
            prompt: "Why drive `lenis.raf` inside `gsap.ticker.add` instead of a separate requestAnimationFrame?",
            options: [
              "Guarantees Lenis scroll update and GSAP ScrollTrigger read the exact same frame clock with zero 1-frame lag",
              "Turns off scrolling completely",
              "Bypass DOM layout",
              "Forces 30fps cap",
            ],
            correctIndex: 0,
            explanation: "Single-clock ticker synchronization prevents jittering on pinned elements.",
          },
        ],
        resources: [
          { id: "res-cw-5-4", title: "Lenis GitHub & Docs", provider: "Darkroom Engineering", url: "https://github.com/darkroomengineering/lenis", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-5-5",
        sortOrder: 5,
        title: "Performance-Conscious Animation & Immersive Scroll Outcome",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Profile paint bottlenecks in Chrome DevTools, avoid backdrop-filter/shadow compositing traps during scrolling, and finalize an immersive scrolling site rhythm.",
        skills: ["Performance", "Lenis Smooth Scroll", "ScrollTrigger"],
        youtubeVideoId: "RkmF-9WtgaM",
        youtubeUrl: "https://www.youtube.com/watch?v=RkmF-9WtgaM",
        videoTitle: "Lenis Smooth Scroll & ScrollTrigger: A Perfect Animation Duo",
        videoDescription:
          "Codegrid production breakdown uniting Lenis, ScrollTrigger timing, and crisp GPU composited transforms.",
        videoCreator: "Codegrid",
        learningObjectives: [
          "Identify paint flashing and forced synchronous layouts in Chrome DevTools Performance tab",
          "Ship an immersive scrolling multi-section prototype hitting consistent 60fps",
        ],
        noteSections: [
          {
            heading: "60FPS Discipline Under Heavy Visual Polish",
            body: "Blurring huge moving sections (`backdrop-blur-2xl` inside sliding containers) or animating SVG strokes across 3000px kills GPU budgets fast. Keep blur filters on static sticky bars, apply `will-change: transform` sparingly only during active scroll pins, and animate composite transforms (`translate3d`, `scale`, `opacity`).",
            takeaway: "Restraint + GPU-composited transforms unlock smooth 60fps across mid-range laptops and phones.",
          },
        ],
        bestPractices: [
          "Audit DevTools -> Rendering -> Paint Flashing on every animated section before shipping.",
        ],
        commonMistakes: [
          {
            mistake: "Slapping `will-change: transform, opacity, filter` on 200 DOM elements",
            whyItHappens: "Explodes GPU texture memory and crashes mobile Safari.",
            fix: "Let GSAP/Motion promote elements transiently only while animating.",
          },
        ],
        realWorldExamples: [
          { siteName: "web.dev Animations Guide", url: "https://web.dev/articles/animations-guide", note: "Browser compositor & layout thrashing rules." },
        ],
        practicalExercise: {
          title: "Immersive Scrolling Website Milestone",
          difficulty: "Challenge",
          estimatedMinutes: 35,
          objective: "Deliver Module 5 milestone: an immersive multi-section scrolling showcase combining Lenis, ScrollTrigger reveals, parallax depth, and clean mobile adaptation.",
          instructions: [
            "Connect hero timeline -> scroll parallax gallery -> horizontal or pinned showcase -> footer CTA.",
            "Profile frame timing and confirm reduced-motion compatibility.",
          ],
          expectedOutput: "Cohesive multi-section scrolling experience running smoothly on desktop & mobile.",
          hints: ["Check that anchor links (`#showcase`) scroll cleanly via `lenis.scrollTo(target)`."],
        },
        knowledgeCheck: {
          question: "Why avoid stacking large `backdrop-filter: blur()` regions inside continuously animated sliding cards?",
          options: [
            "Moving blur layers force continuous pixel-level GPU re-sampling behind every frame and degrade frame rate",
            "Backdrop blur breaks TypeScript",
            "CSS variables stop cascading",
            "Images invert colors",
          ],
          correctIndex: 0,
          explanation: "Static glass surfaces stay fast; animating huge blur regions strains mobile GPUs.",
        },
        lessonQuiz: [
          {
            id: "q-cw-5-5a",
            prompt: "What happens when `will-change: transform` is applied permanently to hundreds of static DOM nodes?",
            options: [
              "Consumes excessive GPU layer memory and risks mobile tab crashes",
              "Doubles battery life",
              "Removes the need for GSAP",
              "Fixes contrast ratios",
            ],
            correctIndex: 0,
            explanation: "GPU promotion layers consume real VRAM; reserve will-change strictly for actively moving layers.",
          },
        ],
        resources: [
          { id: "res-cw-5-5", title: "web.dev Rendering Performance", provider: "Google Chrome", url: "https://web.dev/articles/rendering-performance", duration: "15 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-5",
      title: "Module 5 Check: GSAP, ScrollTrigger & Lenis",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-5-1",
          prompt: "Which setup safely integrates Lenis + GSAP ScrollTrigger inside React?",
          options: [
            "Bind Lenis to gsap.ticker, call ScrollTrigger.update on Lenis scroll, and use gsap.context().revert() + lenis.destroy() on unmount",
            "Run setInterval every 10ms without cleanup",
            "Animate CSS top/left inside scroll listeners",
            "Pin full-width blocks inside narrow mobile screens without matchMedia",
          ],
          correctIndex: 0,
          explanation: "Unified ticker timing and explicit React cleanup deliver buttery, leak-free scroll experiences.",
        },
      ],
    },
  },
  {
    id: "mod-cw-6",
    sortOrder: 6,
    title: "Module 6: Creative Web Technologies",
    summary:
      "Unlock custom graphics programming—HTML5 Canvas API particle fields, magnetic cursor interactions, GLSL vertex/fragment shaders, lightweight OGL WebGL pipelines, image distortion transitions, and 3D + motion fusion.",
    estimatedMinutes: 250,
    skills: ["HTML5 Canvas", "GLSL Shaders", "WebGL / OGL", "Creative Coding"],
    learningOutcomes: [
      "Engineer interactive HTML5 Canvas particle fields reacting smoothly to pointer physics",
      "Write foundational GLSL vertex and fragment shaders with time, resolution, and pointer uniforms",
      "Use lightweight WebGL / OGL planes to execute distortion image transitions and custom backgrounds",
    ],
    lessons: [
      {
        id: "les-cw-6-1",
        sortOrder: 1,
        title: "HTML5 Canvas API & Interactive Particle Systems",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Understand the 2D Canvas rendering loop, Retina DPR canvas scaling, particle spring physics, constellation line connections, and clean animation frame teardown.",
        skills: ["HTML5 Canvas", "Creative Coding"],
        youtubeVideoId: "nrJh8-Ixnu8",
        youtubeUrl: "https://www.youtube.com/watch?v=nrJh8-Ixnu8",
        videoTitle: "JavaScript project tutorial for beginners [HTML Canvas Particles]",
        videoDescription:
          "Complete breakdown of 2D Canvas setup, particle objects, distance math, and connected node constellation effects.",
        videoCreator: "Franks laboratory",
        learningObjectives: [
          "Scale HTML5 `<canvas>` backing bitmap by window.devicePixelRatio for razor-sharp rendering",
          "Implement spatial distance checks connecting nearby interactive constellation nodes",
        ],
        noteSections: [
          {
            heading: "Sharp Canvas Rendering & Spatial Physics",
            body: "Without scaling `canvas.width = rect.width * dpr` and `ctx.scale(dpr, dpr)`, 2D canvases look blurry on Retina laptops. Keep particle loops crisp by capping particle count (~70–140 nodes) and cancelling requestAnimationFrame cleanly on unmount.",
            codeSnippet: `const dpr = Math.min(window.devicePixelRatio || 1, 2);\ncanvas.width = rect.width * dpr;\ncanvas.height = rect.height * dpr;\nctx.setTransform(dpr, 0, 0, dpr, 0, 0);\n\nfunction loop() {\n  ctx.clearRect(0, 0, rect.width, rect.height);\n  updateParticles(); drawConnections();\n  rafId = requestAnimationFrame(loop);\n}`,
            takeaway: "Use setTransform(dpr, 0, 0, dpr, 0, 0) on resize and cancelAnimationFrame on unmount.",
          },
        ],
        bestPractices: [
          "Use squared distance (`dx * dx + dy * dy < rSq`) inside particle link loops instead of calling `Math.sqrt` thousands of times per frame.",
        ],
        commonMistakes: [
          {
            mistake: "Forgetting ResizeObserver / DPI scaling on Canvas elements",
            whyItHappens: "Canvas defaults to 300x150 low-DPI buffer unless synchronized with CSS dimensions.",
            fix: "Resize backing store cleanly with clamped DPR whenever container bounds change.",
          },
        ],
        realWorldExamples: [
          { siteName: "MDN Canvas Tutorial", url: "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial", note: "Core 2D Canvas pipeline reference." },
        ],
        practicalExercise: {
          title: "Repulsion Constellation Canvas",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Build a crisp Retina-scaled React <CanvasField> where nodes repel gently around cursor radius and spring back home.",
          instructions: [
            "Scale canvas buffer with capped DPR <= 2.",
            "Apply pointer repulsion + smooth return elasticity and clean up rafId on unmount.",
          ],
          expectedOutput: "Crisp 60fps interactive backdrop running cleanly inside React.",
          hints: ["Use `requestAnimationFrame` id refs so multiple effects never stack parallel render loops."],
        },
        knowledgeCheck: {
          question: "Why compute `dx * dx + dy * dy < radius * radius` instead of `Math.sqrt(dx * dx + dy * dy) < radius` inside particle loops?",
          options: [
            "Avoids thousands of redundant square-root operations per frame while keeping threshold checks exact",
            "Math.sqrt cannot handle negative integers",
            "Canvas forbids floating point numbers",
            "To double particle size",
          ],
          correctIndex: 0,
          explanation: "Comparing squared distances eliminates costly Math.sqrt calls in tight O(n^2) loops.",
        },
        lessonQuiz: [
          {
            id: "q-cw-6-1a",
            prompt: "What fixes blurry jagged lines on an HTML5 Canvas viewed on a Retina display?",
            options: [
              "Multiply canvas width/height attributes by clamped devicePixelRatio and call ctx.setTransform(dpr, 0, 0, dpr, 0, 0)",
              "Apply CSS filter: blur(1px)",
              "Double font-size on body",
              "Render inside SVG <text>",
            ],
            correctIndex: 0,
            explanation: "Matching backing bitmap pixel density to CSS layout bounds restores sharp HiDPI vector geometry.",
          },
        ],
        resources: [
          { id: "res-cw-6-1", title: "MDN Optimizing Canvas", provider: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-6-2",
        sortOrder: 2,
        title: "Cursor Interactions, Magnetic Trails & Custom Pointers",
        lessonType: "video",
        durationLabel: "45 min",
        summary:
          "Design intentional cursor followers, magnetic button pulls, and context-aware pointer labels that elevate desktop craft while disabling seamlessly on coarse touch screens.",
        skills: ["Cursor Interactions", "HTML5 Canvas"],
        youtubeVideoId: "Baj4e9Y3QJA",
        youtubeUrl: "https://www.youtube.com/watch?v=Baj4e9Y3QJA",
        videoTitle: "Create 2 Awesome Mouse Particle Effect in Canvas | 30 minutes",
        videoDescription:
          "Practical demonstration tracking pointer motion to generate glowing responsive trails and kinetic particle accents.",
        videoCreator: "Arya AI",
        learningObjectives: [
          "Build damped custom cursor rings that adapt label/size over showcase media ('VIEW', 'DRAG')",
          "Disable custom cursors automatically via `(pointer: fine)` media checks so touch phones never get stuck ghost circles",
        ],
        noteSections: [
          {
            heading: "Restrained Pointer Enhancement",
            body: "Never hide the OS cursor globally (`cursor: none`) unless your custom target tracks at instant native latency and switches clearly on text inputs/links. Often, a subtle trailing halo (`pointer-events: none`) orbiting the crisp native pointer gives tactile polish with zero usability friction.",
            codeSnippet: `const isFinePointer = window.matchMedia("(pointer: fine)").matches;\nif (!isFinePointer) return null; // Never render custom cursor halos on phones/tablets!`,
            takeaway: "Gate custom pointer rings behind `(pointer: fine)` and always keep `pointer-events: none`.",
          },
        ],
        bestPractices: [
          "Pause cursor animation loops automatically when the pointer stays stationary to save CPU/battery.",
        ],
        commonMistakes: [
          {
            mistake: "Rendering custom floating cursor circles on iOS/Android touchscreens",
            whyItHappens: "Missing `(pointer: fine)` detection leaves a frozen dot on last tapped coordinate.",
            fix: "Check `matchMedia('(pointer: fine)')` before mounting any cursor follower.",
          },
        ],
        realWorldExamples: [
          { siteName: "Resn Studio", url: "https://resn.co.nz/", note: "Tactile cursor-driven feedback." },
        ],
        practicalExercise: {
          title: "Magnetic Studio Action Button",
          difficulty: "Applied",
          estimatedMinutes: 20,
          objective: "Create a CTA button that subtly follows the pointer up to 8px horizontally/vertically and snaps softly back on leave.",
          instructions: [
            "Bind pointermove relative to button center coordinates.",
            "Respect reduced motion and touch devices (`pointer: coarse`).",
          ],
          expectedOutput: "Snappy restrained magnetic pull without interfering with click accuracy.",
          hints: ["Limit offset to 20–30% of delta so click target never escapes user cursor."],
        },
        knowledgeCheck: {
          question: "Which CSS/JS check prevents custom pointer followers from lingering awkwardly on mobile phones?",
          options: [
            "`window.matchMedia('(pointer: fine)').matches`",
            "`navigator.onLine`",
            "`prefers-color-scheme: dark`",
            "`window.innerHeight > 100`",
          ],
          correctIndex: 0,
          explanation: "`pointer: fine` targets mouse/trackpad environments and excludes coarse touch interfaces.",
        },
        lessonQuiz: [
          {
            id: "q-cw-6-2a",
            prompt: "Why keep `pointer-events: none` on custom trailing cursor elements?",
            options: [
              "Otherwise the floating overlay intercepts clicks meant for underlying links and buttons",
              "It hides cursor shadows",
              "It disables WebGL",
              "It triggers animations",
            ],
            correctIndex: 0,
            explanation: "Ignoring pointer events lets mouse clicks pass unimpeded through visual cursor decorations.",
          },
        ],
        resources: [
          { id: "res-cw-6-2", title: "MDN Pointer Media Feature", provider: "MDN", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer", duration: "10 min" },
        ],
      },
      {
        id: "les-cw-6-3",
        sortOrder: 3,
        title: "Shader Fundamentals & GLSL Introduction",
        lessonType: "video",
        durationLabel: "55 min",
        summary:
          "Step onto the GPU: understand parallel pixel shading, GLSL vertex & fragment pipelines, UV coordinates, `uniforms`, `varyings`, smoothstep shaping functions, and organic gradients.",
        skills: ["GLSL Shaders", "WebGL / OGL"],
        youtubeVideoId: "C8Cuwq1eqDw",
        youtubeUrl: "https://www.youtube.com/watch?v=C8Cuwq1eqDw",
        videoTitle: "Three.js Tutorial on Shaders (beginners)",
        videoDescription:
          "Clear explanation of vertex vs fragment shaders, attributes, uniforms, varyings, and GLSL visual gradients in Three.js.",
        videoCreator: "SimonDev",
        learningObjectives: [
          "Read and write foundational GLSL vertex & fragment programs (`vUv`, `uTime`, `uMouse`)",
          "Shape smooth organic gradients and procedural ripples using `mix()`, `smoothstep()`, and trigonometry",
        ],
        noteSections: [
          {
            heading: "How Vertex & Fragment Shaders Cooperate",
            body: "Vertex shaders run once per 3D corner vertex—positioning points in clip space and bending mesh geometry (waves, ripples). Fragment shaders run in parallel across every single covered pixel on screen, computing final RGBA colors from UV coordinates (0.0 to 1.0) and time uniforms.",
            codeSnippet: `// Fragment Shader: Animated Studio Gradient Field\nuniform float uTime;\nvarying vec2 vUv;\n\nvoid main() {\n  float wave = sin(vUv.x * 4.0 + uTime * 0.6) * 0.5 + 0.5;\n  vec3 base = vec3(0.035, 0.035, 0.045);\n  vec3 glow = vec3(0.72, 0.66, 0.84);\n  vec3 color = mix(base, glow, smoothstep(0.35, 0.95, wave * vUv.y));\n  gl_FragColor = vec4(color, 1.0);\n}`,
            takeaway: "UVs normalize textures cleanly from (0,0) bottom-left to (1,1) top-right regardless of pixel resolution.",
          },
        ],
        bestPractices: [
          "Avoid dynamic branching (`if/else`) inside tight GPU fragment loops; prefer branchless `smoothstep()`, `mix()`, and `step()`.",
        ],
        commonMistakes: [
          {
            mistake: "Writing integer literals like `1` instead of floats `1.0` inside GLSL expressions",
            whyItHappens: "GLSL is strictly typed and refuses implicit `int` to `float` promotion.",
            fix: "Always include decimal points (`0.0`, `1.0`) for float math in shaders.",
          },
        ],
        realWorldExamples: [
          { siteName: "The Book of Shaders", url: "https://thebookofshaders.com/", note: "Interactive playground for GLSL fragment shaping functions." },
        ],
        practicalExercise: {
          title: "Custom Gradient Pulse ShaderMaterial",
          difficulty: "Applied",
          estimatedMinutes: 30,
          objective: "Write a clean GLSL fragment shader blending obsidian surface tones with subtle animated wave luminance.",
          instructions: [
            "Pass `uTime` and `uMouse` uniforms into Three.js `ShaderMaterial` or R3F shader.",
            "Blend colors using `mix()` and `smoothstep()` with strictly typed floats.",
          ],
          expectedOutput: "Silky GPU-rendered organic backdrop running at <1ms frame time.",
          hints: ["Always declare `precision mediump float;` when targeting raw WebGL contexts outside Three.js ShaderMaterial."],
        },
        knowledgeCheck: {
          question: "In GLSL shader programming, what causes a compile error in `float x = 1 + 0.5;`?",
          options: [
            "GLSL forbids implicit int-to-float casting—write `1.0 + 0.5` explicitly",
            "GLSL has no addition operator",
            "Fragments cannot hold floats",
            "Uniforms are missing",
          ],
          correctIndex: 0,
          explanation: "GLSL enforces strict scalar typing: float arithmetic requires explicit decimal literals.",
        },
        lessonQuiz: [
          {
            id: "q-cw-6-3a",
            prompt: "What role do `uniforms` play in WebGL / Three.js shaders?",
            options: [
              "Global values passed from JavaScript (such as uTime, uResolution, uMouse, or uTexture) shared equally across all vertices/fragments",
              "Per-vertex normals only",
              "HTML attributes",
              "CSS media queries",
            ],
            correctIndex: 0,
            explanation: "Uniforms bridge live React/JS interaction data directly into GPU shader execution.",
          },
        ],
        resources: [
          { id: "res-cw-6-3", title: "The Book of Shaders", provider: "Patricio Gonzalez Vivo", url: "https://thebookofshaders.com/", duration: "25 min" },
        ],
      },
      {
        id: "les-cw-6-4",
        sortOrder: 4,
        title: "WebGL Effects, OGL Fundamentals & Image Distortion Transitions",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Use lightweight OGL (~8KB gzip) or Three.js image planes to build displacement-map transitions, hover RGB shifts, and scroll-velocity wave bending on studio photography.",
        skills: ["WebGL / OGL", "Distortion Transitions", "GLSL Shaders"],
        youtubeVideoId: "kJpyUp_pQqU",
        youtubeUrl: "https://www.youtube.com/watch?v=kJpyUp_pQqU",
        videoTitle: "#webgl Displacement Map Transition - Tutorial n°1",
        videoDescription:
          "Focused OGL + GLSL tutorial demonstrating fluid displacement-map hover transitions between photography textures.",
        videoCreator: "Robin Payot - WebGL tutorials",
        learningObjectives: [
          "Configure a minimal OGL Renderer, Plane geometry, Program shader, and Texture loader",
          "Sync DOM image `getBoundingClientRect()` bounds with WebGL plane uniforms cleanly",
        ],
        noteSections: [
          {
            heading: "Why Studios Love OGL for 2D Image Distortion",
            body: "When an editorial showcase only needs liquid image hover transitions and scroll-velocity wave bends—without full PBR 3D shadow pipelines—OGL gives direct WebGL control in a fraction of Three.js's bundle footprint.",
            codeSnippet: `// Displacement UV offset in GLSL Fragment Shader\nvec2 disp = texture2D(tDisp, vUv).rg;\nvec2 uv1 = vUv + uProgress * (disp - 0.5) * 0.28;\nvec2 uv2 = vUv - (1.0 - uProgress) * (disp - 0.5) * 0.28;\nvec4 imgA = texture2D(tImage1, uv1);\nvec4 imgB = texture2D(tImage2, uv2);\ngl_FragColor = mix(imgA, imgB, smoothstep(0.0, 1.0, uProgress));`,
            takeaway: "Use OGL when you want ultra-lightweight custom shaders and DOM-synced photography distortion.",
          },
        ],
        bestPractices: [
          "Keep underlying HTML `<img>` elements intact with opacity: 0 (or clean fallback) so screen readers and initial SSR remain intact even if WebGL fails.",
        ],
        commonMistakes: [
          {
            mistake: "Stretching non-square photos inside uniform 0..1 UVs without cover-aspect correction",
            whyItHappens: "Image dimensions differ from plane aspect ratio.",
            fix: "Pass container and image resolution uniforms to replicate CSS `object-fit: cover` inside UVs.",
          },
        ],
        realWorldExamples: [
          { siteName: "OGL Examples Gallery", url: "https://oframe.github.io/ogl/examples/", note: "Official minimal WebGL examples." },
        ],
        practicalExercise: {
          title: "Displacement Image Transition Shader",
          difficulty: "Challenge",
          estimatedMinutes: 30,
          objective: "Animate a `uProgress` uniform (0 -> 1 via GSAP on hover) blending two showcase frames through a displacement UV offset.",
          instructions: [
            "Interpolate `uProgress` cleanly with GSAP or Motion on hover/click.",
            "Include fallback `<img>` visibility if WebGL context is unavailable.",
          ],
          expectedOutput: "Crisp fluid image transition preserving photo aspect ratios.",
          hints: ["Center displacement around `(disp - 0.5)` so textures don't drift permanently toward one corner."],
        },
        knowledgeCheck: {
          question: "Why keep an accessible HTML `<img>` element in the DOM alongside WebGL photo distortion planes?",
          options: [
            "Preserves SEO indexing, alt text for screen readers, and clean instant fallback if WebGL is disabled or slow",
            "OGL cannot read URLs otherwise",
            "Prevents CSS borders",
            "Forces software rendering",
          ],
          correctIndex: 0,
          explanation: "Pairing semantic HTML media with progressive WebGL upgrades keeps sites inclusive and resilient.",
        },
        lessonQuiz: [
          {
            id: "q-cw-6-4a",
            prompt: "When is OGL often preferred over full Three.js?",
            options: [
              "For lightweight custom shader backgrounds and 2D WebGL image transitions requiring minimal bundle size",
              "For rendering full rigged GLTF characters with PBR shadow maps out of the box",
              "For server-side SQL queries",
              "For compiling Tailwind",
            ],
            correctIndex: 0,
            explanation: "OGL trims higher-level 3D baggage for tiny custom shader footprints.",
          },
        ],
        resources: [
          { id: "res-cw-6-4", title: "OGL Minimal WebGL Library", provider: "Oframe", url: "https://github.com/oframe/ogl", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-6-5",
        sortOrder: 5,
        title: "Interactive Backgrounds & Combining 3D with Motion Design",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Fuse Three.js post-processing shaders, scroll velocity distortion, and Motion/GSAP UI choreography into one unified studio visual language.",
        skills: ["Creative Coding", "GLSL Shaders", "Interactive Backgrounds"],
        youtubeVideoId: "12yVUxIkag0",
        youtubeUrl: "https://www.youtube.com/watch?v=12yVUxIkag0",
        videoTitle: "Transition effect with #threejs postprocessing",
        videoDescription:
          "Live coding walkthrough by Yuri Artiukh combining Three.js shaders, custom post-processing, and coordinated animation curves.",
        videoCreator: "Yuri Artiukh (akella)",
        learningObjectives: [
          "Drive WebGL shader distortion intensity directly from Lenis scroll velocity or Motion values",
          "Maintain single visual cohesion across DOM typography and WebGL surfaces",
        ],
        noteSections: [
          {
            heading: "Unifying DOM & WebGL Motion Timing",
            body: "The hallmark of studio-grade engineering is seamless choreography between HTML DOM typography and WebGL pixels: when a modal opens or a section enters via GSAP (`power3.out`, 0.7s), fade or morph shader uniforms along the exact same GSAP timeline.",
            codeSnippet: `// Drive shader uniform on the SAME GSAP timeline as HTML copy!\nconst tl = gsap.timeline();\ntl.to(shaderMaterial.uniforms.uDistort, { value: 0.45, duration: 0.4, ease: "power2.out" })\n  .to(".project-title", { y: 0, opacity: 1, duration: 0.5 }, "<0.1");`,
            takeaway: "Bind DOM tweens and WebGL shader uniforms onto shared GSAP timelines so pixels feel unified.",
          },
        ],
        bestPractices: [
          "Ensure background interactive shaders remain low-contrast and subdued behind editorial text so legibility stays effortless.",
        ],
        commonMistakes: [
          {
            mistake: "Stacking bright distracting particle fireworks directly behind small 14px body paragraphs",
            whyItHappens: "Failing to check contrast against dynamic backgrounds.",
            fix: "Place subtle radial dark vignettes behind foreground copy or limit shader highlights to calm periphery.",
          },
        ],
        realWorldExamples: [
          { siteName: "Codrops WebGL Case Studies", url: "https://tympanus.net/codrops/category/tutorials/", note: "Industry benchmarks uniting GSAP + WebGL shaders." },
        ],
        practicalExercise: {
          title: "Unified DOM + Shader Transition",
          difficulty: "Challenge",
          estimatedMinutes: 30,
          objective: "Wire one GSAP hover/click timeline that animates both an editorial HTML label and a WebGL uniform simultaneously.",
          instructions: [
            "Mutate `uniforms.uIntensity.value` inside the exact timeline sliding the project title.",
            "Confirm text contrast remains >= 4.5:1 across all hover intensities.",
          ],
          expectedOutput: "Cohesive multi-layer transition tying typography directly to shader physics.",
          hints: ["Always dispose geometries, materials, and renderer instances inside useEffect unmount."],
        },
        knowledgeCheck: {
          question: "How do creative developers make WebGL backgrounds and HTML headings feel like one unified system?",
          options: [
            "Animate shader uniforms on the exact same GSAP timeline and easing curves as DOM typography",
            "Run completely disconnected CSS transitions on 4-second loops",
            "Use bright neon colors behind light gray text",
            "Disable WebGL resizing",
          ],
          correctIndex: 0,
          explanation: "Sharing timelines and easing curves links WebGL pixels seamlessly with UI motion.",
        },
        lessonQuiz: [
          {
            id: "q-cw-6-5a",
            prompt: "What must be called inside React cleanup when unmounting a custom Three.js or WebGL effect?",
            options: [
              "Dispose geometries, materials, textures, and cancel animation frames",
              "Reload browser window",
              "Clear localStorage",
              "Nothing—WebGL frees GPU VRAM automatically immediately",
            ],
            correctIndex: 0,
            explanation: "Explicit GPU disposal avoids hitting browser WebGL context limits across page visits.",
          },
        ],
        resources: [
          { id: "res-cw-6-5", title: "Codrops Creative Tutorials", provider: "Codrops", url: "https://tympanus.net/codrops/", duration: "20 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-6",
      title: "Module 6 Check: Shaders, Canvas & Creative Web Tech",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-6-1",
          prompt: "Which pairing ensures custom HTML5 Canvas or WebGL effects look crisp yet stay inclusive and fast?",
          options: [
            "Capped HiDPI scaling (`dpr <= 2`), cleanup disposal, `pointer: fine` checks on cursor tricks, and semantic DOM fallbacks",
            "Permanent 4K textures with uncleaned animation loops",
            "Custom cursor circles forced onto touch phones",
            "Hiding all <img> tags with zero alt attributes",
          ],
          correctIndex: 0,
          explanation: "Engineering discipline keeps visual shaders fast on laptops, sharp on Retina displays, and accessible everywhere.",
        },
      ],
    },
  },
  {
    id: "mod-cw-7",
    sortOrder: 7,
    title: "Module 7: Premium Website Architecture",
    summary:
      "Structure scalable creative codebases with Vite, React, Tailwind CSS, reusable design tokens, Astro for content-heavy storytelling sites, Core Web Vitals optimization, technical SEO, accessibility, and responsive mobile polish.",
    estimatedMinutes: 205,
    skills: ["Vite & React", "Tailwind CSS v4", "Astro", "Performance & SEO"],
    learningOutcomes: [
      "Organize Vite + React + Tailwind projects into clean feature, primitive, and asset boundaries",
      "Deploy Astro Islands architecture when shipping editorial, agency blog, or portfolio showcases",
      "Ship accessible, mobile-verified creative sites scoring high on Core Web Vitals and SEO metadata",
    ],
    lessons: [
      {
        id: "les-cw-7-1",
        sortOrder: 1,
        title: "Frontend Structure, Vite Workflows & Tailwind CSS Tokens",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Configure Vite bundling, Tailwind CSS v4 `@theme` design tokens, clean feature directories, and reusable style helpers without messy utility bloat.",
        skills: ["Vite & React", "Tailwind CSS v4", "Design Systems"],
        youtubeVideoId: "6biMWgD6_JY",
        youtubeUrl: "https://www.youtube.com/watch?v=6biMWgD6_JY",
        videoTitle: "Tailwind CSS v4 Full Course 2026 | Master Tailwind in One Hour",
        videoDescription:
          "Modern Tailwind CSS workflow covering CSS-first @theme tokens, JIT engine performance, and clean responsive design systems.",
        videoCreator: "JavaScript Mastery",
        learningObjectives: [
          "Structure Vite React apps cleanly (`components/ui`, `sections`, `canvas`, `lib/data`)",
          "Encode studio surface/font/spacing tokens cleanly with Tailwind CSS v4 `@theme`",
        ],
        noteSections: [
          {
            heading: "Tokenized Tailwind + Vite Speed",
            body: "Clean creative apps isolate visual scenes (`src/canvas/`), reusable design primitives (`src/components/ui/`), narrative sections (`src/sections/`), and typed case-study content (`src/data/`). Pairing Tailwind CSS custom variables gives zero-runtime style consistency.",
            codeSnippet: `@import "tailwindcss";\n\n@theme {\n  --font-sans: "Plus Jakarta Sans", system-ui, sans-serif;\n  --font-mono: "JetBrains Mono", monospace;\n  --color-obsidian: #09090b;\n  --color-lavender: #b9a9d6;\n}`,
            takeaway: "Clean folder boundaries and CSS-first theme tokens prevent large creative builds from turning into spaghetti.",
          },
        ],
        bestPractices: [
          "Keep domain data (project case studies, specs) cleanly separated in typed data files rather than hardcoded inside TSX JSX.",
        ],
        commonMistakes: [
          {
            mistake: "Dumping 25 components, shaders, and mock JSON arrays inside one giant App.tsx",
            whyItHappens: "Rushing prototyping without folder hygiene.",
            fix: "Split interactive 3D, UI primitives, and section layouts early.",
          },
        ],
        realWorldExamples: [
          { siteName: "Tailwind CSS Docs", url: "https://tailwindcss.com/docs/theme", note: "CSS-first @theme design system reference." },
        ],
        practicalExercise: {
          title: "Vite + Tailwind Studio Starter Architecture",
          difficulty: "Guided",
          estimatedMinutes: 25,
          objective: "Design a clean folder & `@theme` CSS token architecture for your final capstone.",
          instructions: [
            "Define `--color-*` and `--font-*` tokens matching your DESIGN.md.",
            "Map out `src/canvas/`, `src/components/`, `src/sections/`, and `src/data/` modules.",
          ],
          expectedOutput: "Scalable project directory & tokenized global stylesheet.",
          hints: ["Use Vite manualChunks if bundling heavy Three.js libraries for cleaner caching."],
        },
        knowledgeCheck: {
          question: "Why keep Three.js shaders, React UI primitives, and structured portfolio data in separate modules?",
          options: [
            "Maintains clean separation of concerns, simplifies code-splitting via lazy imports, and speeds refactoring",
            "Vite rejects subdirectories",
            "Tailwind ignores files inside folders",
            "It removes TypeScript checks",
          ],
          correctIndex: 0,
          explanation: "Modular separation keeps heavy graphics code lazy-loadable and UI readable.",
        },
        lessonQuiz: [
          {
            id: "q-cw-7-1a",
            prompt: "What advantage does Tailwind CSS v4 `@theme` provide for creative design systems?",
            options: [
              "Generates utility classes straight from native CSS design tokens readable across both React components and custom shaders/JS",
              "Disables responsive breakpoints",
              "Requires SASS compilation",
              "Removes custom fonts",
            ],
            correctIndex: 0,
            explanation: "Native CSS variables unify DOM styling and canvas/GSAP theme syncing effortlessly.",
          },
        ],
        resources: [
          { id: "res-cw-7-1", title: "Vite Features Guide", provider: "Vite", url: "https://vite.dev/guide/features.html", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-7-2",
        sortOrder: 2,
        title: "Responsive Creative Design & Mobile Craftsmanship",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Adapt ambitious desktop grids, oversized display typography, and interactive layouts gracefully to 390px viewports without clipping, overflow, or cramped tap targets.",
        skills: ["Responsive Design", "Mobile Optimization"],
        youtubeVideoId: "J_r6hBo9lO4",
        youtubeUrl: "https://www.youtube.com/watch?v=J_r6hBo9lO4",
        videoTitle: "Responsive Web Development Complete Course for Beginners | Tutorial + Full Project",
        videoDescription:
          "Comprehensive responsive engineering workflow covering CSS Grid, Flexbox, container adaptation, and mobile-first styling.",
        videoCreator: "Sheryians Coding School",
        learningObjectives: [
          "Eliminate horizontal scrollbar leaks (`overflow-x-clip`) caused by sliding animation offsets",
          "Maintain >= 44px touch targets and generous breathing room at 390px",
        ],
        noteSections: [
          {
            heading: "Taming Overflow & Touch Ergonomics",
            body: "Creative animations (`translateX(120px)` before entrance) often silently widen mobile document width, creating annoying horizontal page wiggle. Apply `overflow-x: clip` (preserving `position: sticky`!) on section wrappers, stack split grids cleanly to 1 column below `md:`, and keep mobile sticky headers compact.",
            codeSnippet: `/* Always prefer overflow-x: clip over hidden when children use sticky positioning */\n.page-shell {\n  overflow-x: clip;\n}`,
            takeaway: "Use overflow-x: clip so animated offsets never break mobile horizontal bounds or sticky navs.",
          },
        ],
        bestPractices: [
          "Test every single section in Chrome DevTools at 390x844 (mobile) and 768x1024 (tablet) before shipping.",
        ],
        commonMistakes: [
          {
            mistake: "Using `overflow-x: hidden` on a parent wrapping a `position: sticky` timeline or navbar",
            whyItHappens: "In CSS, `overflow: hidden` breaks descendant `position: sticky`.",
            fix: "Switch to `overflow-x: clip` cleanly.",
          },
        ],
        realWorldExamples: [
          { siteName: "MDN Overflow Clip", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-x", note: "Preserves sticky positioning cleanly." },
        ],
        practicalExercise: {
          title: "Mobile 390px Responsive Audit",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Audit and harden one split 3D/motion showcase section at 390px width.",
          instructions: [
            "Confirm document.documentElement.scrollWidth <= window.innerWidth at 390px.",
            "Ensure all interactive buttons measure >= 44px height/touch target cleanly.",
          ],
          expectedOutput: "Zero horizontal overflow and comfortable mobile tap ergonomics.",
          hints: ["Replace fixed px heights like `h-[720px]` on mobile text sections with `min-h-[420px]`. "],
        },
        knowledgeCheck: {
          question: "Why choose `overflow-x: clip` instead of `overflow-x: hidden` on creative layouts containing sticky sidebars?",
          options: [
            "`overflow-x: clip` clips stray horizontal offsets without breaking descendant `position: sticky` behavior",
            "`clip` increases WebGL shader resolution",
            "`hidden` disables mouse clicks",
            "`clip` centers flexbox automatically",
          ],
          correctIndex: 0,
          explanation: "Using `clip` prevents scroll container traps that silently disable sticky positioning.",
        },
        lessonQuiz: [
          {
            id: "q-cw-7-2a",
            prompt: "What causes sudden horizontal page wobble on mobile when scroll reveal cards translate from the right edge?",
            options: [
              "Animated offscreen horizontal offsets widen document scrollWidth unless clipped on section wrappers",
              "Missing Tailwind fonts",
              "Dark mode color contrast",
              "Using React Router",
            ],
            correctIndex: 0,
            explanation: "Pre-entrance horizontal offsets expand viewport width unless bounded by overflow-x: clip.",
          },
        ],
        resources: [
          { id: "res-cw-7-2", title: "Google Responsive Design Basics", provider: "web.dev", url: "https://web.dev/learn/design/", duration: "20 min" },
        ],
      },
      {
        id: "les-cw-7-3",
        sortOrder: 3,
        title: "Astro Architecture for Content & Agency Showcase Sites",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Understand when Astro's zero-JS-by-default Islands architecture outperforms monolithic SPAs—delivering instant editorial pages with selective React/Three.js interactive islands.",
        skills: ["Astro", "Tailwind CSS v4", "Performance & SEO"],
        youtubeVideoId: "pYcURpRW3tk",
        youtubeUrl: "https://www.youtube.com/watch?v=pYcURpRW3tk",
        videoTitle: "Integrating Tailwind CSS with Astro: Build Stylish Web Components Fast",
        videoDescription:
          "Practical walkthrough combining Astro static generation, Markdown collections, Tailwind styling, and selective JS hydration.",
        videoCreator: "Leabs",
        learningObjectives: [
          "Decide clearly between React SPA (Vite) vs Astro Islands based on interactivity ratio",
          "Hydrate interactive React/R3F islands selectively using `client:visible` or `client:idle`",
        ],
        noteSections: [
          {
            heading: "Astro Islands: Zero Unused JS",
            body: "On content-heavy portfolios, architecture journals, or agency showcases, shipping 300KB of React JS just to render static case-study paragraphs wastes mobile CPU. Astro compiles static HTML to 0KB JS while hydrating only the interactive React/Three.js/GSAP widgets you mark with `client:visible`.",
            codeSnippet: `---\nimport HeroCanvas from '../components/HeroCanvas.tsx';\n---\n<Layout title="Atelier North — Architecture">\n  <!-- Interactive 3D Island hydrates smoothly when visible -->\n  <HeroCanvas client:visible />\n  <EditorialCaseStudies /> <!-- Compiles to pure zero-JS HTML -->\n</Layout>`,
            takeaway: "Use `client:visible` on below-the-fold interactive React/WebGL islands for lightning-fast Lighthouse scores.",
          },
        ],
        bestPractices: [
          "Reserve `client:load` strictly for immediate above-the-fold interactive hero controls; defer secondary widgets with `client:visible`.",
        ],
        commonMistakes: [
          {
            mistake: "Marking every single component in an Astro site `client:load`",
            whyItHappens: "Throws away Astro's partial hydration benefit completely.",
            fix: "Keep static sections pure `.astro` HTML and hydrate selectively.",
          },
        ],
        realWorldExamples: [
          { siteName: "Astro Showcase", url: "https://astro.build/showcase/", note: "Agency portfolios shipping 100/100 Lighthouse scores." },
        ],
        practicalExercise: {
          title: "Astro Islands Architecture Map",
          difficulty: "Applied",
          estimatedMinutes: 20,
          objective: "Classify a 6-section studio website into zero-JS static HTML blocks vs hydrated React/3D islands.",
          instructions: [
            "Pick appropriate directives (`none`, `client:load`, `client:visible`) per component.",
            "Justify why an interactive pricing toggle or 3D viewport gets hydrated selectively.",
          ],
          expectedOutput: "Clear hydration budget specification cutting unnecessary client JS.",
          hints: ["Static case study text, footers, and imagery need zero client JS hydration."],
        },
        knowledgeCheck: {
          question: "What does `client:visible` do on a React component mounted inside an Astro page?",
          options: [
            "Defers downloading and hydrating that component's JavaScript bundle until it scrolls near the viewport",
            "Hides the element with CSS opacity: 0",
            "Forces synchronous server rendering of Three.js",
            "Turns off Tailwind styling",
          ],
          correctIndex: 0,
          explanation: "Intersection-driven hydration protects initial page speed without sacrificing interactive depth.",
        },
        lessonQuiz: [
          {
            id: "q-cw-7-3a",
            prompt: "When is Vite + React SPA preferable to Astro?",
            options: [
              "For highly stateful web applications (dashboards, real-time editors, continuous multi-route WebGL canvases) where state lives across views",
              "For simple text-only blogs",
              "Whenever SEO is ignored",
              "Never",
            ],
            correctIndex: 0,
            explanation: "Match architecture to problem: Astro shines on content-first editorial sites; Vite/Next/React SPAs excel on app-heavy interactive flows.",
          },
        ],
        resources: [
          { id: "res-cw-7-3", title: "Astro Islands Architecture", provider: "Astro Docs", url: "https://docs.astro.build/en/concepts/islands/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-7-4",
        sortOrder: 4,
        title: "Performance, SEO, Accessibility & Production Hygiene",
        lessonType: "video",
        durationLabel: "55 min",
        summary:
          "Engineer semantic landmarks, structured OpenGraph/SEO metadata, WCAG AA contrast, reduced-motion safety, and crisp Core Web Vitals (LCP, CLS, INP) on creative builds.",
        skills: ["Performance & SEO", "Accessibility"],
        youtubeVideoId: "W5EXDOV4oZM",
        youtubeUrl: "https://www.youtube.com/watch?v=W5EXDOV4oZM",
        videoTitle: "How to Create Responsive Websites (TailwindCSS)",
        videoDescription:
          "Focused implementation guide polishing clean semantic structure, responsive ergonomics, and production markup discipline.",
        videoCreator: "Austin Davis",
        learningObjectives: [
          "Configure complete `<title>`, meta description, canonical, and OpenGraph social share tags",
          "Optimize LCP hero assets, prevent CLS shifts, and test full keyboard focus flows",
        ],
        noteSections: [
          {
            heading: "Creative Craft Without Leaving Users Behind",
            body: "Studio polish includes technical rigor: descriptive semantic `<header>`, `<main>`, `<nav>`, `<article>` landmarks, clear `focus-visible` outlines on every button, WebP/AVIF imagery with explicit width/height attributes, preconnected font loading, and full OpenGraph social cards.",
            codeSnippet: `<main id="main-content">\n  <section aria-labelledby="hero-heading">\n    <h1 id="hero-heading">Spatial Brand Systems</h1>\n  </section>\n</main>\n/* Never strip focus outlines completely—style them cleanly! */\nbutton:focus-visible, a:focus-visible {\n  outline: 2px solid var(--accent-signal);\n  outline-offset: 2px;\n}`,
            takeaway: "High-craft agencies treat keyboard accessibility, LCP < 2.5s, and clean SEO as baseline professional craft.",
          },
        ],
        bestPractices: [
          "Run Chrome DevTools Lighthouse (Performance + Accessibility + Best Practices + SEO) in Incognito on every build.",
        ],
        commonMistakes: [
          {
            mistake: "Disabling `:focus` outlines globally via `* { outline: none }`",
            whyItHappens: "Dislike of default blue halos on mouse clicks.",
            fix: "Use `:focus-visible` so mouse clicks stay minimal while keyboard navigation shows clear rings.",
          },
        ],
        realWorldExamples: [
          { siteName: "web.dev Core Web Vitals", url: "https://web.dev/explore/learn-core-web-vitals", note: "LCP, CLS, and INP optimization guides." },
        ],
        practicalExercise: {
          title: "Production Readiness & Lighthouse Checklist",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Inspect metadata, landmark structure, `:focus-visible` states, and Core Web Vitals readiness.",
          instructions: [
            "Navigate an entire page using only Tab, Shift+Tab, Enter, and Escape.",
            "Add complete OpenGraph title/description/image metadata and check zero CLS.",
          ],
          expectedOutput: "Verified accessible, SEO-complete production page structure.",
          hints: ["Provide concise descriptive alt attributes on showcase visuals—never empty or keyword-stuffed strings."],
        },
        knowledgeCheck: {
          question: "Which selector keeps mouse click outlines minimal while preserving clear focus indicators for keyboard users?",
          options: [":focus-visible", ":hover", ":visited", "::selection"],
          correctIndex: 0,
          explanation: "`:focus-visible` activates reliably for keyboard Tab navigation without cluttering pointer clicks.",
        },
        lessonQuiz: [
          {
            id: "q-cw-7-4a",
            prompt: "What prevents Cumulative Layout Shift (CLS) on portfolio case-study thumbnails?",
            options: [
              "Explicit aspect-ratio classes or width/height attributes reserving exact box height prior to image decode",
              "Using opacity transitions without sizes",
              "Removing alt attributes",
              "Lazy-loading hero H1 text",
            ],
            correctIndex: 0,
            explanation: "Reserving box dimensions stops page content from jumping downward as media streams in.",
          },
        ],
        resources: [
          { id: "res-cw-7-4", title: "W3C WCAG Quick Reference", provider: "W3C", url: "https://www.w3.org/WAI/WCAG22/quickref/", duration: "15 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-7",
      title: "Module 7 Check: Production Architecture & Craft",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-7-1",
          prompt: "Which architecture matches a content-heavy studio showcase wanting near-zero idle JavaScript?",
          options: [
            "Astro static sections paired with selective `client:visible` React/3D islands",
            "Importing 12 heavy libraries on every static markdown page",
            "Bypassing CSS design tokens completely",
            "Using overflow-x: hidden over sticky menus",
          ],
          correctIndex: 0,
          explanation: "Astro's Islands model compiles static sections cleanly while hydrating interactive islands only where needed.",
        },
      ],
    },
  },
  {
    id: "mod-cw-8",
    sortOrder: 8,
    title: "Module 8: Creative Website Production",
    summary:
      "Execute complete end-to-end production websites from brief and stack selection through AI-assisted implementation, 3D & motion refinement, cross-device QA, Vercel production deployment, and award-caliber case study presentation.",
    estimatedMinutes: 225,
    skills: ["Production Delivery", "Vercel Deployment", "Case Study Presentation"],
    learningOutcomes: [
      "Execute a structured multi-week Creative Website launch plan across design, engineering, 3D, and QA",
      "Deploy production Vite/React/Astro/Next.js builds cleanly on Vercel with preview & production URLs",
      "Document and present live projects through clean GitHub repositories, READMEs, and walkthrough videos",
    ],
    lessons: [
      {
        id: "les-cw-8-1",
        sortOrder: 1,
        title: "Planning Real Projects, Selecting Stack & Visual Direction",
        lessonType: "video",
        durationLabel: "60 min",
        summary:
          "Launch your capstone cleanly: select an industry domain (Architecture, Fashion, Automotive, Hospitality, Creative Studio, Tech Product), lock stack choices, and author a complete visual direction spec.",
        skills: ["Production Delivery", "Creative Direction"],
        youtubeVideoId: "E-fdPfRxkzQ",
        youtubeUrl: "https://www.youtube.com/watch?v=E-fdPfRxkzQ",
        videoTitle: "Build and Deploy a Unique 3D Web Developer Portfolio with React, Three JS & GSAP",
        videoDescription:
          "Complete project walkthrough uniting React architecture, Three.js scenes, GSAP scroll triggers, and responsive UI craft.",
        videoCreator: "JavaScript Mastery",
        learningObjectives: [
          "Match frontend stack (React + Motion/GSAP + Spline/R3F) tightly to project goals",
          "Scope >= 5 distinct narrative sections cleanly before writing feature code",
        ],
        noteSections: [
          {
            heading: "Lock Scope Before Opening Your Editor",
            body: "Unscoped builds wander endlessly. Define your Capstone Charter upfront: Industry choice (e.g. Boutique Architectural Studio 'Kanso Atelier' or Acoustic Tech Brand), 5+ concrete sections, interactive 3D hero choice (Spline or R3F), motion signature (GSAP ScrollTrigger + Lenis or Motion), and exact deliverables.",
            codeSnippet: `# Capstone Charter — Kanso Architecture\n- Stack: Vite + React + TypeScript + Tailwind CSS + R3F + GSAP/Lenis\n- Sections (6): 1) 3D Hero Monolith  2) Studio Philosophy Reveal\n  3) Selected Works Grid  4) Interactive Material Inspector\n  5) Spatial Timeline  6) Studio Contact & Manifesto Footer`,
            takeaway: "Scope discipline guarantees you ship an extraordinarily polished 5–6 section flagship instead of half-finished pages.",
          },
        ],
        bestPractices: [
          "Build the complete responsive HTML/Typography skeleton across all 5+ sections FIRST before spending hours polishing individual shader tweaks.",
        ],
        commonMistakes: [
          {
            mistake: "Spending 90% of project time tweaking hero particle colors while leaving sections 2–5 broken or empty",
            whyItHappens: "Over-optimizing the top fold first.",
            fix: "Ship structural fidelity across all sections early, then polish 3D/motion layers in iterative passes.",
          },
        ],
        realWorldExamples: [
          { siteName: "Bruno Simon Portfolio Blueprint", url: "https://bruno-simon.com/", note: "End-to-end creative direction alignment." },
        ],
        practicalExercise: {
          title: "Lock Final Capstone Project Charter",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Finalize your chosen industry, visual direction, stack selection, and 5+ section blueprint.",
          instructions: [
            "Pick an industry domain (Architecture, Fashion, Automotive, Restaurant, Creative Studio, Tech Product, Digital Agency).",
            "Write section titles, interactive mechanics, and 3D scene role for each section.",
          ],
          expectedOutput: "Approved production roadmap guiding Module 8 capstone implementation.",
          hints: ["Name real brand copy & authentic project case studies rather than generic Lorem Ipsum placeholders."],
        },
        knowledgeCheck: {
          question: "Which build sequence reliably produces finished, cohesive 5+ section creative websites on time?",
          options: [
            "Establish typography, tokens, and responsive structure across all sections first, then layer 3D, GSAP/Motion choreography, and optimization",
            "Spend the whole week polishing only one 3D cube",
            "Skip responsive styling until after deploy",
            "Write random Lorem Ipsum placeholders in final production",
          ],
          correctIndex: 0,
          explanation: "Vertical structural completion prevents unfinished lower sections when deadlines hit.",
        },
        lessonQuiz: [
          {
            id: "q-cw-8-1a",
            prompt: "Why replace Lorem Ipsum early with real industry-authentic headlines and case study specs?",
            options: [
              "Typography hierarchy, line wraps, and section rhythm depend directly on real headline lengths and realistic data shapes",
              "Browsers reject Latin text",
              "Three.js parses English words",
              "CSS fails on uppercase words",
            ],
            correctIndex: 0,
            explanation: "Real domain copy exposes layout wrapping and spacing bugs immediately.",
          },
        ],
        resources: [
          { id: "res-cw-8-1", title: "Awwwards Case Study Inspiration", provider: "Awwwards", url: "https://www.awwwards.com/", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-8-2",
        sortOrder: 2,
        title: "AI-Assisted Execution, 3D Integration & Cross-Device Testing",
        lessonType: "video",
        durationLabel: "60 min",
        summary:
          "Integrate AI coding workflows cleanly during capstone construction—wiring GSAP/Motion transitions, interactive Spline/R3F viewports, and rigorous cross-device visual QA.",
        skills: ["Production Delivery", "AI Workflows", "Cross-Device QA"],
        youtubeVideoId: "i0229UsdBwc",
        youtubeUrl: "https://www.youtube.com/watch?v=i0229UsdBwc",
        videoTitle: "Build Your Dream 3D Dev Awwwards Portfolio in 2 hours",
        videoDescription:
          "Full live architecture session integrating React Three Fiber, Drei, GSAP timelines, and clean multi-section responsive styling.",
        videoCreator: "Ali Sanati Dev",
        learningObjectives: [
          "Execute multi-section builds cleanly by combining DESIGN.md context with modular React components",
          "Run structured cross-device QA across 1440px, 1280px, 768px, and 390px viewports",
        ],
        noteSections: [
          {
            heading: "Cross-Device Visual & Motion Verification",
            body: "Test your capstone thoroughly before deploying: check zero horizontal scroll overflow on 390px, test touch scrolling past hero 3D canvases, confirm modal focus and Escape dismissal, test hover fallback behaviors on touch devices, and verify clean dark/light surface legibility everywhere.",
            takeaway: "Great interactive craft feels equally intentional on a 390px phone and a wide studio monitor.",
          },
        ],
        bestPractices: [
          "Use browser network throttling ('Fast 3G') in DevTools once to ensure 3D hero loading states feel composed on slower connections.",
        ],
        commonMistakes: [
          {
            mistake: "Testing only on a 1920px external monitor with hover mouse inputs",
            whyItHappens: "Mobile overflow and touch trap bugs stay invisible until tested at 390px.",
            fix: "Verify every section in mobile device emulation and real mobile Safari/Chrome if possible.",
          },
        ],
        realWorldExamples: [
          { siteName: "Chrome DevTools Device Mode", url: "https://developer.chrome.com/docs/devtools/device-mode", note: "CPU/network throttling & mobile layout audits." },
        ],
        practicalExercise: {
          title: "Capstone Cross-Device QA Sign-Off",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Execute a complete QA pass across mobile, tablet, and desktop breakpoints before final deployment.",
          instructions: [
            "Audit 390px and 1280px viewports for clipped type, overlapping layers, and broken nav links.",
            "Confirm clean WebGL/Spline fallback and >= 4.5:1 text contrast.",
          ],
          expectedOutput: "Clean verified repository ready for live Vercel launch.",
          hints: ["Ensure every external link carries `rel='noopener noreferrer'` safely."],
        },
        knowledgeCheck: {
          question: "Why test your finished 3D website under 'Fast 3G' network throttling before submitting?",
          options: [
            "Exposes oversized unoptimized 3D assets and proves text/UI Suspense fallbacks render gracefully while models stream",
            "Increases WebGL texture resolution",
            "Disables React StrictMode",
            "Skips Vercel deployment checks",
          ],
          correctIndex: 0,
          explanation: "Throttled testing ensures real users never see broken blanks over cellular connections.",
        },
        lessonQuiz: [
          {
            id: "q-cw-8-2a",
            prompt: "What should happen on mobile touchscreens if a desktop hover animation swaps an image or scales a 3D tilt?",
            options: [
              "Ensure content stays accessible and readable via tap or clean default framing without depending on hover",
              "Hide mobile text until mouse hover",
              "Render a JavaScript error dialog",
              "Force desktop zoom",
            ],
            correctIndex: 0,
            explanation: "Touch devices have no persistent hover state; critical visuals must work naturally without hover.",
          },
        ],
        resources: [
          { id: "res-cw-8-2", title: "Chrome DevTools Performance", provider: "Chrome Developers", url: "https://developer.chrome.com/docs/devtools/performance", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-8-3",
        sortOrder: 3,
        title: "Production Optimization, Bundles & Vercel Deployment",
        lessonType: "video",
        durationLabel: "50 min",
        summary:
          "Ship cleanly to Vercel: verify clean production `npm run build`, configure clean SPA rewrites or headers, verify custom assets load from relative/CDN paths, and inspect live Lighthouse metrics.",
        skills: ["Vercel Deployment", "Production Delivery"],
        youtubeVideoId: "akYkJrH9Ftw",
        youtubeUrl: "https://www.youtube.com/watch?v=akYkJrH9Ftw",
        videoTitle: "How To Deploy A Vite App On Vercel (Full Tutorial 2026)",
        videoDescription:
          "Step-by-step live deployment of a modern Vite + React application to Vercel with build settings and live URL verification.",
        videoCreator: "Money Tools Academy",
        learningObjectives: [
          "Configure clean Vercel framework build settings (`npm run build`, `dist`) and SPA fallback `vercel.json`",
          "Audit production bundle chunks, console cleanliness, and live asset paths",
        ],
        noteSections: [
          {
            heading: "Zero-404 Vite/React Routing on Vercel",
            body: "When deploying a client-routed Vite + React Router SPA to Vercel, refreshing `/work/kanso` directly can 404 unless a rewrite routes HTML navigation back to `/index.html`. Adding a 3-line `vercel.json` prevents live refresh errors completely.",
            codeSnippet: `// vercel.json for React Router SPAs on Vercel\n{\n  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]\n}`,
            takeaway: "Verify direct hard-refreshes across sub-routes right after your Vercel production deploy finishes.",
          },
        ],
        bestPractices: [
          "Keep zero secrets in `VITE_*` public variables and check `npm run build` locally before pushing to main.",
        ],
        commonMistakes: [
          {
            mistake: "Deploying an app whose sub-routes return 404 on browser page refresh",
            whyItHappens: "Missing SPA fallback rewrite on static hosts.",
            fix: "Add `vercel.json` rewrite rule cleanly or use framework-native routing.",
          },
        ],
        realWorldExamples: [
          { siteName: "Vercel Vite Deployment Guide", url: "https://vercel.com/docs/frameworks/vite", note: "Official build & routing configuration." },
        ],
        practicalExercise: {
          title: "Live Vercel Production Launch",
          difficulty: "Applied",
          estimatedMinutes: 25,
          objective: "Deploy your project to a public Vercel production URL and verify zero 404s or broken assets.",
          instructions: [
            "Run `npm run build` locally and fix any warnings/type issues.",
            "Connect repository to Vercel, configure `vercel.json` if SPA, and verify live HTTPS URL.",
          ],
          expectedOutput: "Clean live production HTTPS deployment passing mobile & desktop checks.",
          hints: ["Inspect browser DevTools Network & Console on the live Vercel URL—never assume local localhost equals production."],
        },
        knowledgeCheck: {
          question: "Why add a rewrite rule in `vercel.json` for client-side React Router SPAs?",
          options: [
            "So reloading deep paths like `/projects/atelier` serves `/index.html` cleanly instead of a server 404",
            "To double Three.js triangle counts",
            "To compile Tailwind CSS",
            "To bypass HTTPS",
          ],
          correctIndex: 0,
          explanation: "Static hosts need SPA rewrites so direct URL visits hand route paths cleanly to React Router.",
        },
        lessonQuiz: [
          {
            id: "q-cw-8-3a",
            prompt: "What should ALWAYS be verified directly on the live Vercel production URL before submitting for review?",
            options: [
              "Hard page refreshes, console zero-error cleanliness, 3D asset streaming, and 390px mobile layout",
              "Only that localhost:5173 opened once",
              "That source maps expose private secrets",
              "That buttons lack labels",
            ],
            correctIndex: 0,
            explanation: "Live deployment verification catches missing assets, case-sensitive path bugs, and rewrite gaps.",
          },
        ],
        resources: [
          { id: "res-cw-8-3", title: "Vercel Deployment Docs", provider: "Vercel", url: "https://vercel.com/docs", duration: "15 min" },
        ],
      },
      {
        id: "les-cw-8-4",
        sortOrder: 4,
        title: "Case Study Documentation & Presenting Finished Websites",
        lessonType: "video",
        durationLabel: "55 min",
        summary:
          "Package your flagship creative build for studio directors and internship reviewers: craft a crisp GitHub README, record an expressive walkthrough reel, and prepare your final assignment submission.",
        skills: ["Case Study Presentation", "Production Delivery"],
        youtubeVideoId: "_bDVjVbHJbQ",
        youtubeUrl: "https://www.youtube.com/watch?v=_bDVjVbHJbQ",
        videoTitle: "Publish Your Astro Personal Site to Vercel and Automate Content Updates",
        videoDescription:
          "Production workflow covering automated deployments, clean documentation, and live portfolio publishing.",
        videoCreator: "Content Island",
        learningObjectives: [
          "Write a concise, visual GitHub README highlighting architecture, motion stack, performance score, and setup steps",
          "Record a crisp 60–90s presentation walkthrough demonstrating interactions, 3D mechanics, and responsive views",
        ],
        noteSections: [
          {
            heading: "Presenting Creative Work Like a Senior Studio",
            body: "Design directors judge how clearly you communicate craft decisions: state your industry thesis, summarize why you picked R3F vs Spline or GSAP vs Motion, call out one technical optimization you engineered (e.g. Draco GLB compression or GPU Lenis sync), and include clean Live URL + GitHub + Video Walkthrough.",
            codeSnippet: `# Kanso Architectural Studio — Interactive Showcase\n- Live Website: https://kanso-atelier.vercel.app\n- Stack: React 19, TypeScript, Tailwind CSS v4, R3F + Drei, GSAP ScrollTrigger + Lenis\n- Highlights: 1.2MB Draco-compressed architectural hero, 60fps Lenis ticker sync, WCAG AA contrast.`,
            takeaway: "A sharp README + calm walkthrough video communicates engineering maturity immediately.",
          },
        ],
        bestPractices: [
          "Open your walkthrough reel straight on the live website hero in action—skip long static slide decks.",
        ],
        commonMistakes: [
          {
            mistake: "Submitting a GitHub repository still containing default boilerplate README ('Create React App / Vite Template')",
            whyItHappens: "Rushing final project submission.",
            fix: "Document project overview, stack, local setup, live URL, and visual preview clearly.",
          },
        ],
        realWorldExamples: [
          { siteName: "Flowgrid Final Project Spec", url: "/courses/creative-web-development", note: "Complete capstone submission & administrator review flow." },
        ],
        practicalExercise: {
          title: "Prepare Final Project Submission Package",
          difficulty: "Challenge",
          estimatedMinutes: 30,
          objective: "Finalize your live deployed URL, GitHub README, technology list, and optional presentation video URL for final submission.",
          instructions: [
            "Audit your GitHub README to ensure Live URL, stack details, and setup steps are crystal clear.",
            "Double-check all 5+ sections, interactive 3D hero, animations, and mobile responsiveness on the live deployment.",
          ],
          expectedOutput: "Complete award-caliber submission ready for Flowgrid administrator review.",
          hints: ["Submit cleanly inside the Final Project panel once all modules and quizzes are complete."],
        },
        knowledgeCheck: {
          question: "What makes a creative web project submission stand out immediately to an engineering or design reviewer?",
          options: [
            "A live fast-loading Vercel deployment paired with clear GitHub README architecture notes and cohesive 3D/motion execution",
            "Submitting an empty repository without a live link",
            "Leaving default Vite template README text untouched",
            "Blocking mobile viewports",
          ],
          correctIndex: 0,
          explanation: "Live URL proof + clear engineering README + cohesive polish demonstrates studio readiness.",
        },
        lessonQuiz: [
          {
            id: "q-cw-8-4a",
            prompt: "What should your final project README highlight concisely?",
            options: [
              "Project thesis, Live URL, stack architecture (React/Three.js/Spline/GSAP), and optimization highlights",
              "Personal passwords or API keys",
              "Hundreds of lines of minified bundle logs",
              "Lorem ipsum paragraphs",
            ],
            correctIndex: 0,
            explanation: "Structured summaries let reviewers understand technical scope and execution in seconds.",
          },
        ],
        resources: [
          { id: "res-cw-8-4", title: "GitHub Profile & Project README Guide", provider: "GitHub", url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes", duration: "10 min" },
        ],
      },
    ],
    moduleQuiz: {
      id: "quiz-cw-mod-8",
      title: "Module 8 Check: Production Delivery & Presentation",
      passingScorePercent: 70,
      questions: [
        {
          id: "mq-cw-8-1",
          prompt: "Which checklist items belong in every production creative web launch before final project review?",
          options: [
            "All >= 5 sections responsive on 390px & desktop, 3D & GSAP/Motion working smoothly, zero console errors on live Vercel URL, and clear GitHub README",
            "Desktop-only screenshots inside an empty repo",
            "Default Vite template copy with 404 sub-routes",
            "Uncompressed 50MB models",
          ],
          correctIndex: 0,
          explanation: "Complete cross-device polish, live deployment reliability, and clear documentation complete production delivery.",
        },
      ],
    },
  },
];
