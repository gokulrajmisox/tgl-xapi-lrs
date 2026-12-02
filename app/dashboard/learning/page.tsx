import { redirect } from "next/navigation";

export const metadata = {
  title: "My Learning — Flowgrid Learning",
  description:
    "Flowgrid Learning dashboard tracking Creative Web Development modules, Skill Constellation, and Final Project status.",
};

export default function LearningDashboardPage() {
  redirect("/learn");
}
