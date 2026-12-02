import { redirect } from "next/navigation";

export default function LegacyLearningPathwaysPage() {
  redirect("/learn?tab=roadmap");
}
