export type EmailTemplateKey =
  | "enrollment_confirmed"
  | "intern_invited"
  | "internship_approved"
  | "password_reset_notice";

export type EmailTemplateDefinition = {
  template_key: EmailTemplateKey;
  subject_template: string;
  body_template: string;
  description: string;
  updated_at: string;
};

export const DEFAULT_EMAIL_TEMPLATES: EmailTemplateDefinition[] = [
  {
    template_key: "intern_invited",
    subject_template: "Welcome to Flowgrid Learning — Your Intern Account is Ready",
    body_template:
      "Hello {{studentName}},\n\nYour Flowgrid Learning intern account has been provisioned by your administrator.\n\nAssigned cohort: {{cohortName}}\nSign-in portal: {{dashboardUrl}}\n\nYou will be prompted to set a personal password on your first sign-in.\n\n— Flowgrid Learning",
    description: "Sent when a Flowgrid administrator creates a new intern account.",
    updated_at: "2026-11-14T00:00:00.000Z",
  },
  {
    template_key: "enrollment_confirmed",
    subject_template: "New Course Assigned on Flowgrid Learning — {{programmeName}}",
    body_template:
      "Hello {{studentName}},\n\nYour Flowgrid administrator assigned {{programmeName}} to your learning workspace.\n\nAssigned date: {{joinedOn}}\nWorkspace URL: {{dashboardUrl}}\n\nOpen your dashboard to begin the study modules and track your progress.\n\n— Flowgrid Learning",
    description: "Sent when an administrator assigns a course to an intern.",
    updated_at: "2026-11-14T00:00:00.000Z",
  },
  {
    template_key: "internship_approved",
    subject_template: "Track Completion Approved — {{achievementTitle}}",
    body_template:
      "Hello {{studentName}},\n\nYour Flowgrid mentor has approved your project submission and completion milestones for {{achievementTitle}}.\n\nCheck your Flowgrid Learning dashboard for detailed feedback notes.\n\n— Flowgrid Learning",
    description: "Sent when a mentor or administrator approves final project and track completion.",
    updated_at: "2026-11-13T00:00:00.000Z",
  },
  {
    template_key: "password_reset_notice",
    subject_template: "Flowgrid Learning Password Reset Notice",
    body_template:
      "Hello {{studentName}},\n\nYour administrator issued a temporary password reset for your Flowgrid Learning account.\n\nSign in at {{dashboardUrl}} to choose a new personal password.\n\n— Flowgrid Learning",
    description: "Sent when an administrator resets an intern password.",
    updated_at: "2026-11-13T00:00:00.000Z",
  },
];

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function interpolateTemplate(template: string, variables: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => variables[key] ?? "");
}

export function renderTglEmail(params: {
  template: EmailTemplateDefinition;
  variables: Record<string, string>;
  isTestMode: boolean;
  isSimulatedTransaction?: boolean;
}): { subject: string; text: string; html: string } {
  const rawSubject = interpolateTemplate(params.template.subject_template, params.variables);
  const rawBody = interpolateTemplate(params.template.body_template, params.variables);

  const testPrefix = params.isTestMode ? "[TEST] " : "";
  const subject = rawSubject.startsWith("[TEST]") ? rawSubject : `${testPrefix}${rawSubject}`;

  const testBannerText = params.isTestMode
    ? "=== TEST MODE EMAIL — INTERNAL PREVIEW ===\n\n"
    : "";

  const text = `${testBannerText}${rawBody}`;

  const testBannerHtml = params.isTestMode
    ? `<div style="margin-bottom:20px;padding:10px 14px;border:1px solid #b9a9d6;border-radius:8px;background:#1b1824;color:#d9cdee;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;">TEST MODE EMAIL — INTERNAL PREVIEW</div>`
    : "";

  const paragraphs = rawBody
    .split("\n\n")
    .map((block) => `<p style="margin:0 0 14px;line-height:1.65;color:#d6d4ce;font-size:14px;">${escapeHtml(block).replaceAll("\n", "<br />")}</p>`)
    .join("");

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:32px 16px;background:#090909;color:#f4f3ef;font-family:Inter,system-ui,-apple-system,sans-serif;">
  <div style="max-width:580px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);border-radius:20px;background:#111111;padding:32px;">
    <p style="margin:0 0 20px;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#b9a9d6;">FLOWGRID LEARNING · INTERNAL INTERN ACADEMY</p>
    ${testBannerHtml}
    <h1 style="margin:0 0 20px;font-size:22px;font-weight:500;letter-spacing:-0.03em;color:#f4f3ef;">${escapeHtml(subject)}</h1>
    ${paragraphs}
    <hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:24px 0 16px;" />
    <p style="margin:0;font-size:11px;color:rgba(244,243,239,0.45);">Flowgrid Learning Internal Portal</p>
  </div>
</body>
</html>`;

  return { subject, text, html };
}
