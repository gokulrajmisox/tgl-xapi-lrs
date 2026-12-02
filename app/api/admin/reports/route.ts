import { NextResponse } from "next/server";
import { listInternAccounts } from "@/lib/auth/intern-store";
import {
  listAdminDirectoryUsers,
  listAllApplicationsForAdmin,
  requireAdminActor,
} from "@/lib/certifications/store";
import { listAllCoursesRaw, listCoursesCatalog } from "@/lib/courses/store";
import { getMentorConsoleDataAsync } from "@/lib/learning-workspace-store";

function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (auth.error) {
    return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format");

  const [courses, interns, applications, users, mentorData] =
    await Promise.all([
      listAllCoursesRaw(true),
      listInternAccounts(),
      listAllApplicationsForAdmin(),
      listAdminDirectoryUsers(),
      getMentorConsoleDataAsync(),
    ]);

  const internRows = await Promise.all(
    interns.map(async (intern) => {
      const catalog = await listCoursesCatalog(intern.id, true);
      const assigned = catalog.filter(
        (c) => intern.assignedCourseIds.includes(c.id) || c.enrolled,
      );
      const avgProgress =
        assigned.length > 0
          ? Math.round(
              assigned.reduce((acc, c) => acc + c.progressPercent, 0) / assigned.length,
            )
          : 0;
      const completedCourses = assigned.filter(
        (c) => c.progressPercent === 100 && c.quizPassed,
      ).length;
      const completedLessons = assigned.reduce((acc, c) => acc + c.completedLessonCount, 0);
      return {
        id: intern.id,
        name: intern.name,
        email: intern.email,
        cohort: intern.cohort,
        status: intern.status,
        assignedCount: assigned.length,
        avgProgress,
        completedCourses,
        completedLessons,
        updatedAt: intern.updatedAt,
      };
    }),
  );

  const activeInterns = internRows.filter((r) => r.status === "active").length;
  const averageCompletionPercent =
    internRows.length > 0
      ? Math.round(
          internRows.reduce((acc, r) => acc + r.avgProgress, 0) / internRows.length,
        )
      : 0;
  const approvedSubmissions = mentorData.submissions.filter((s) => s.status === "approved");
  const completedApplications = applications.filter((a) => a.status === "completed");

  const summary = {
    generatedAt: new Date().toISOString(),
    totalCourses: courses.length,
    publishedCourses: courses.filter((c) => c.isPublished).length,
    directoryUsers: users.length,
    totalInterns: internRows.length,
    activeInterns,
    averageCompletionPercent,
    totalSubmissions: mentorData.submissions.length,
    approvedSubmissions: approvedSubmissions.length,
    internshipTracksActive: applications.length,
    completedTracks: completedApplications.length,
  };

  if (format === "csv") {
    const lines: string[] = [
      "Section,ID,Name_or_Title,Email,Cohort_or_Project,Status,Progress_Percent,Timestamp",
      ...internRows.map((row) =>
        [
          "InternProgress",
          row.id,
          row.name,
          row.email,
          row.cohort,
          row.status,
          `${row.avgProgress}%`,
          row.updatedAt,
        ]
          .map(csvEscape)
          .join(","),
      ),
      ...mentorData.submissions.map((s) =>
        [
          "ProjectSubmission",
          s.id,
          s.projectTitle,
          s.learnerEmail,
          s.learnerName,
          s.status,
          "",
          s.submittedAt,
        ]
          .map(csvEscape)
          .join(","),
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="flowgrid-learning-analytics.csv"',
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    { summary, internRows },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
