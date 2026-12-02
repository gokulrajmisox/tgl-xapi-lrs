import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getInternById,
  resetInternPasswordByAdmin,
  updateInternAssignedCourses,
  updateInternStatus,
} from "@/lib/auth/intern-store";
import { verifySameOriginRequest } from "@/lib/auth/request-security";
import { requireAdminActor } from "@/lib/certifications/store";
import { syncInternCourseAssignments } from "@/lib/courses/store";

const PatchInternSchema = z.object({
  status: z.enum(["active", "inactive"]).optional(),
  assignedCourseIds: z.array(z.string().trim().min(1)).optional(),
  resetPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ internId: string }> },
) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const auth = await requireAdminActor(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });
  }

  const { internId } = await params;
  const parsed = PatchInternSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid intern update payload." },
      { status: 400 },
    );
  }

  let updated = getInternById(internId);
  if (!updated) {
    return NextResponse.json({ error: "Intern account not found." }, { status: 404 });
  }

  if (parsed.data.status) {
    const res = await updateInternStatus(internId, parsed.data.status);
    if (!res.intern) {
      return NextResponse.json({ error: res.error ?? "Status update failed." }, { status: 400 });
    }
    updated = res.intern;
  }

  if (parsed.data.assignedCourseIds) {
    const res = await updateInternAssignedCourses(internId, parsed.data.assignedCourseIds);
    if (!res.intern) {
      return NextResponse.json({ error: res.error ?? "Course assignment update failed." }, { status: 400 });
    }
    updated = res.intern;
  }

  if (parsed.data.resetPassword) {
    const res = await resetInternPasswordByAdmin(internId, parsed.data.resetPassword);
    if (!res.intern) {
      return NextResponse.json({ error: res.error ?? "Password reset failed." }, { status: 400 });
    }
    updated = res.intern;
  }

  await syncInternCourseAssignments({
    userId: updated.id,
    assignedCourseIds: updated.assignedCourseIds,
    isActive: updated.status === "active",
  });

  return NextResponse.json(
    { intern: updated },
    { headers: { "Cache-Control": "no-store" } },
  );
}
