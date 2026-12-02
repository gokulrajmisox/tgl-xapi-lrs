import React from "react";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { FirebaseProvider } from "@/components/firebase-provider";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const Analytics = () => null;

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Flowgrid Learning — Creative Web Development Academy",
  description:
    "Private internal academy for Flowgrid interns covering AI-assisted development, React, Motion, Spline 3D, Three.js, GSAP, Lenis, GLSL shaders, and live deployment.",
  openGraph: {
    title: "Flowgrid Learning — Creative Web Development Academy",
    description:
      "Internal studio curriculum and interactive skill constellation for Flowgrid interns.",
    type: "website",
  },
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5F7" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakarta.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseProvider>
            {children}
            <Analytics />
          </FirebaseProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
