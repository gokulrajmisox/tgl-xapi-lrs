import { redirect } from "next/navigation";
import { resolveCurrentActor } from "@/lib/certifications/store";

export const metadata = {
  title: "Project Reviews — Flowgrid Learning",
};

export default async function MentorPage() {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login?next=/admin?section=reviews");
  }

  if (user.role === "admin") {
    redirect("/admin?section=reviews");
  }

  redirect("/learn");
}
