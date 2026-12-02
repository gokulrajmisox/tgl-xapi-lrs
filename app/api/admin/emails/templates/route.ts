import { NextResponse } from "next/server";
import { z } from "zod";
import {
  listEmailTemplates,
  requireAdminActor,
  updateEmailTemplate,
} from "@/lib/certifications/store";

const TemplateSchema = z.object({
  templateKey: z.enum([
    "enrollment_confirmed",
    "intern_invited",
    "internship_approved",
    "password_reset_notice",
  ]),
  subjectTemplate: z.string().trim().min(3).max(200),
  bodyTemplate: z.string().trim().min(10).max(4000),
});

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (auth.error) return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });

  const templates = await listEmailTemplates();
  return NextResponse.json({ templates }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (auth.error) return NextResponse.json({ error: auth.error.message }, { status: auth.error.status });

  const parsed = TemplateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email template payload." }, { status: 400 });
  }

  const template = await updateEmailTemplate(parsed.data);
  return NextResponse.json({ template }, { status: 200 });
}
