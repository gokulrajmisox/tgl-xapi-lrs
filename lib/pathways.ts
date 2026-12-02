export type Pathway = {
  number: string;
  title: string;
  category: string;
  description: string;
  skills: string[];
  level: string;
  accent: string;
};

export const pathways: Pathway[] = [
  {
    number: "01",
    title: "Creative Web Development",
    category: "Creative Web",
    description:
      "Design and ship visually expressive, interactive websites using AI coding partners, Modern React, Motion, Spline 3D, Three.js, React Three Fiber, GSAP, Lenis, WebGL shaders, Astro, and Vercel.",
    skills: [
      "Visual Direction",
      "AI Workflows",
      "Modern React & Motion",
      "Spline & R3F 3D",
      "GSAP & Lenis",
      "GLSL Shaders",
    ],
    level: "Studio Intensive",
    accent: "#b9a9d6",
  },
];

export const pathwayCategories = ["All", "Creative Web"];
