import { redirect } from "next/navigation";

export default function LegacyExplorePage() {
  redirect("/learn?tab=constellation");
}
