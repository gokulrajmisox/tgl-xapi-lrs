import { redirect } from "next/navigation";
import { resolveCurrentActor } from "@/lib/certifications/store";

export default async function Home() {
  const { user } = await resolveCurrentActor();

  if (!user) {
    redirect("/auth/login");
  }

  if (user.mustChangePassword) {
    redirect("/auth/change-password");
  }

  if (user.role === "admin") {
    redirect("/admin");
  }

  redirect("/learn");
}
