import { NextResponse } from "next/server";
import { resolveCurrentActor } from "@/lib/certifications/store";
import { buildProgrammeWorkspacePayload } from "@/lib/learning/course-workspace";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const actor = await resolveCurrentActor({ request });
  if (!actor.user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const payload = await buildProgrammeWorkspacePayload({
    slug,
    user: actor.user,
  });

  if (!payload) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  if (payload.detail.locked && actor.user.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied. This course is not assigned to your intern account." },
      { status: 403 },
    );
  }

  return NextResponse.json(
    {
      ...payload.detail,
      internshipTrack: payload.internshipTrack,
      internshipApplication: payload.internshipApplication,
      progression: payload.progression,
      enrolledAt: payload.enrolledAt,
      completedOn: payload.completedOn,
      projectSubmissions: payload.projectSubmissions,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
