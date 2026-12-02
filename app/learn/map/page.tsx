import { redirect } from "next/navigation";

export default function LegacyLearningMapPage() {
  redirect("/learn?tab=constellation");
}
