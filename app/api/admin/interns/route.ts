import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createInternAccount,
  listInternAccounts,
} from "@/lib/auth/intern-store";
import { verifySameOriginRequest } from "@/lib/auth/request-security";
import { requireAdminActor } from "@/lib/certifications/store";
import { listCoursesCatalog, syncInternCourseAssignments } from "@/lib/courses/store";

const CreateInternSchema = z.object({
  name: z.string().trim().min(2, "Intern full name is required.").max(120),
  email: z.string().trim().email("Provide a valid intern email address.").max(180),
  password: z.string().min(8, "Initial password must be at least 8 characters.").max(128),
  cohort: z.string().trim().min(2).max(120).optional(),
  assignedCourseIds: z.array(z.string().trim().min(1)).default([]),
});

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });
  }

  const [interns, catalog] = await Promise.all([
    listInternAccounts(),
    listCoursesCatalog(null, true),
  ]);

  const enrichedInterns = await Promise.all(
    interns.map(async (intern) => {
      const courses = await listCoursesCatalog(intern.id, true);
      const assignedCourses = courses.filter(
        (c) => intern.assignedCourseIds.includes(c.id) || c.enrolled,
      );
      const averageProgressPercent =
        assignedCourses.length > 0
          ? Math.round(
              assignedCourses.reduce((acc, c) => acc + c.progressPercent, 0) /
                assignedCourses.length,
            )
          : 0;
      const completedModulesCount = assignedCourses.reduce(
        (acc, c) => acc + c.passedModuleQuizCount,
        0,
      );
      const completedLessonsCount = assignedCourses.reduce(
        (acc, c) => acc + c.completedLessonCount,
        0,
      );

      return {
        ...intern,
        assignedCourseCount: assignedCourses.length,
        averageProgressPercent,
        completedModulesCount,
        completedLessonsCount,
        courseProgress: assignedCourses.map((c) => ({
          courseId: c.id,
          courseSlug: c.slug,
          title: c.title,
          progressPercent: c.progressPercent,
          completedLessonCount: c.completedLessonCount,
          lessonCount: c.lessonCount,
          quizPassed: c.quizPassed,
        })),
      };
    }),
  );

  return NextResponse.json(
    {
      interns: enrichedInterns,
      courses: catalog.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.category,
        moduleCount: c.moduleCount,
        lessonCount: c.lessonCount,
        isPublished: c.isPublished,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const auth = await requireAdminActor(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });
  }

  const parsed = CreateInternSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid intern account details." },
      { status: 400 },
    );
  }

  const created = await createInternAccount(parsed.data);
  if (!created.intern) {
    return NextResponse.json(
      { error: created.error ?? "Unable to create intern account." },
      { status: created.statusCode ?? 400 },
    );
  }

  await syncInternCourseAssignments({
    userId: created.intern.id,
    assignedCourseIds: created.intern.assignedCourseIds,
    isActive: true,
  });

  return NextResponse.json(
    { intern: created.intern },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
