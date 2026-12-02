import { redirect } from "next/navigation";

export default async function LegacyProgrammeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(
    slug === "creative-web-development"
      ? "/courses/creative-web-development"
      : "/courses",
  );
}
