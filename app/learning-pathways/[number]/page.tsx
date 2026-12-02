import { redirect } from "next/navigation";

export default function LegacyLearningPathwayNumberPage() {
  redirect("/learn?tab=roadmap");
}
