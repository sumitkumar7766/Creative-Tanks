import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { EmailLog } from "@/models/EmailLog";
import { getEmailConfig } from "@/lib/email/email-config";
import { getEmailUsageStats, sendEmail } from "@/lib/email/email-service";
import { buildEmailFromTemplate, EmailTemplateName } from "@/lib/email/email-templates/templates";
import { sanitizeInput } from "@/lib/rate-limit";

function buildSampleData(template: EmailTemplateName, siteUrl: string): any {
  switch (template) {
    case "welcome":
      return {
        recipientName: "Alex Rivera",
        portalName: "Creative Tanks Team Workspace",
        loginUrl: `${siteUrl}/team/login`,
      };
    case "team-invitation":
      return {
        recipientName: "Alex Rivera",
        designation: "Full Stack Engineer",
        activationUrl: `${siteUrl}/team/activate?token=sample-preview-token`,
        expiresIn: "48 hours",
      };
    case "client-invitation":
      return {
        recipientName: "Jordan Lee",
        company: "Acme Labs",
        activationUrl: `${siteUrl}/client/activate?token=sample-preview-token`,
        expiresIn: "48 hours",
      };
    case "task-assigned":
      return {
        recipientName: "Alex Rivera",
        taskTitle: "Implement Resend Email Templates",
        workspaceName: "Smart India Hackathon 2026",
        assignedBy: "Sumit Kumar",
        priority: "High",
        dueDate: "2026-12-10",
        taskUrl: `${siteUrl}/team/tasks`,
      };
    case "task-updated":
      return {
        recipientName: "Alex Rivera",
        taskTitle: "Implement Resend Email Templates",
        status: "Completed",
        updatedBy: "Sumit Kumar",
        note: "Approved cleanly.",
        taskUrl: `${siteUrl}/team/tasks`,
      };
    case "event-invitation":
      return {
        recipientName: "Alex Rivera",
        eventName: "Smart India Hackathon 2026",
        organizer: "Ministry of Education",
        eventDate: "2026-12-15",
        teamName: "Creative Tanks",
        role: "Team Leader",
        eventUrl: `${siteUrl}/team/events`,
      };
    case "event-update":
      return {
        recipientName: "Alex Rivera",
        eventName: "Smart India Hackathon 2026",
        updateTitle: "Submission Deadline Reminder",
        summary: "Final PPT and GitHub repository links are due in 24 hours.",
        eventUrl: `${siteUrl}/team/events`,
      };
    case "password-reset":
      return {
        recipientName: "Alex Rivera",
        isConfirmation: true,
        loginUrl: `${siteUrl}/team/login`,
      };
    case "project-update":
      return {
        recipientName: "Jordan Lee",
        projectTitle: "Acme AI SaaS Platform",
        stage: "Quality Assurance",
        summary: "Milestone 3 passed QA and is ready for your review in the Client Portal.",
        projectUrl: `${siteUrl}/client/projects`,
      };
    case "review-request":
      return {
        recipientName: "Jordan Lee",
        projectTitle: "Acme AI SaaS Platform",
        reviewUrl: `${siteUrl}/client/projects`,
      };
    case "admin-notification":
    default:
      return {
        badge: "Test Alert",
        heading: "Creative Tanks Resend Delivery Test",
        intro: "This is a live test notification sent from the Admin Email Testing Console.",
        details: [
          { label: "Provider", value: "Resend API" },
          { label: "Environment", value: process.env.NODE_ENV || "development" },
        ],
        ctaLabel: "Open Admin Notifications",
        ctaUrl: `${siteUrl}/admin/notifications`,
      };
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  const cfg = getEmailConfig();
  const usage = await getEmailUsageStats();

  let logs: any[] = [];
  const db = await connectToDatabase();
  if (db && isDbConnected()) {
    logs = await EmailLog.find({}).sort({ createdAt: -1 }).limit(30).lean();
  }

  return NextResponse.json({
    success: true,
    data: {
      config: cfg,
      usage,
      logs,
      templates: [
        "admin-notification",
        "welcome",
        "team-invitation",
        "client-invitation",
        "task-assigned",
        "task-updated",
        "event-invitation",
        "event-update",
        "password-reset",
        "project-update",
        "review-request",
      ],
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "manage_settings");
  if ("errorResponse" in auth) return auth.errorResponse;

  const body = sanitizeInput(await req.json());
  const template = (body.template || "admin-notification") as EmailTemplateName;
  const cfg = getEmailConfig();
  const built = buildEmailFromTemplate(
    template,
    buildSampleData(template, cfg.siteUrl),
    cfg.siteUrl
  );

  if (body.action === "preview") {
    return NextResponse.json({
      success: true,
      data: { subject: built.subject, html: built.html, text: built.text },
    });
  }

  const to = String(body.to || cfg.adminEmail || "").trim();
  if (!to) {
    return NextResponse.json(
      { success: false, error: "Recipient email is required." },
      { status: 400 }
    );
  }

  const result = await sendEmail({
    to,
    subject: `[TEST] ${built.subject}`,
    html: built.html,
    text: built.text,
    emailType: "admin_test",
    templateName: template,
    isTest: true,
    skipDevGuard: Boolean(body.forceSendInDev),
  });

  return NextResponse.json({
    success: result.sent || Boolean(result.devModeSimulated),
    data: result,
    message: result.sent
      ? `Test email sent via Resend (ID: ${result.resendEmailId})`
      : result.devModeSimulated
      ? "Dev Mode active: email logged as Deferred (check 'Force Send in Dev' to dispatch via Resend)."
      : result.error || "Email delivery failed",
  });
}
