import { after } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { Project } from "../models/Project";
import { Milestone } from "../models/Milestone";
import { Task } from "../models/Task";
import { ProjectActivity } from "../models/ProjectActivity";
import { Notification } from "../models/Notification";

const MILESTONE_STATUS_PROGRESS: Record<string, number> = {
  Approved: 100,
  Completed: 100,
  "Awaiting Client Approval": 90,
  "In Progress": 50,
  Delayed: 35,
  Blocked: 25,
  Upcoming: 0,
};

/**
 * Computes authoritative server-side project progress:
 * 1) Milestone weighted progress (if milestones exist)
 * 2) Task weighted progress (if tasks exist)
 * 3) Manual adjustment (only if project.progressMode === "manual")
 */
export async function recalculateProjectProgress(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) return null;

  if (
    project.progressMode === "manual" &&
    typeof project.manualProgressAdjustment === "number"
  ) {
    project.calculatedProgress = Math.max(0, Math.min(100, project.manualProgressAdjustment));
    project.progressBasis = project.manualProgressReason
      ? `Authorized adjustment: ${project.manualProgressReason}`
      : "Authorized manager progress update";
    project.lastProgressUpdate = new Date();
    await project.save();
    return project;
  }

  const [milestones, tasks] = await Promise.all([
    Milestone.find({ projectId }).lean(),
    Task.find({ projectId }).lean(),
  ]);

  let progress = 0;
  let basis = "Project initialized (no milestones/tasks yet)";

  if (
    (project.progressMode === "milestone_weighted" || tasks.length === 0) &&
    milestones.length > 0
  ) {
    let totalWeight = 0;
    let earnedWeight = 0;
    for (const m of milestones) {
      const w = m.weight || 1;
      totalWeight += w;
      earnedWeight += w * ((MILESTONE_STATUS_PROGRESS[m.status] ?? 0) / 100);
    }
    progress = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    const doneCount = milestones.filter((m) => ["Completed", "Approved"].includes(m.status)).length;
    basis = `Weighted milestones (${doneCount}/${milestones.length} completed)`;
  } else if (tasks.length > 0) {
    const sum = tasks.reduce((acc, t) => {
      if (t.status === "Completed") return acc + 100;
      if (t.status === "Under Review") return acc + 85;
      return acc + (typeof t.progress === "number" ? t.progress : 0);
    }, 0);
    progress = Math.round(sum / tasks.length);
    const doneTasks = tasks.filter((t) => t.status === "Completed").length;
    basis = `Completed tasks (${doneTasks}/${tasks.length} completed)`;
  }

  project.calculatedProgress = Math.max(0, Math.min(100, progress));
  project.progressBasis = basis;
  project.lastProgressUpdate = new Date();
  await project.save();
  revalidateTag("public-data", "max");
  revalidatePath("/", "layout");
  return project;
}

export async function recordProjectActivity(params: {
  projectId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  eventType: string;
  title: string;
  summary: string;
  status?: string;
  attachment?: string;
  visibility?: "internal" | "team_only" | "admin_only" | "client_visible";
}) {
  return ProjectActivity.create({
    ...params,
    visibility: params.visibility || "internal",
  });
}

export async function sendPortalNotification(params: {
  recipientType: "admin" | "client" | "team";
  recipientId?: string;
  type: any;
  title: string;
  message: string;
  link?: string;
  entityType?: string;
  entityId?: string;
  skipEmail?: boolean;
}) {
  const notif = await Notification.create({
    recipientType: params.recipientType,
    recipientId: params.recipientId,
    type: params.type,
    title: params.title,
    message: params.message,
    link: params.link,
    entityType: params.entityType,
    entityId: params.entityId,
    channel: "portal",
    isRead: false,
  }).catch(() => null);

  // Run Resend email delivery using Next.js after() so Vercel serverless functions
  // complete post-response email work cleanly without delaying the HTTP response.
  if (!params.skipEmail) {
    const dispatchEmail = async () => {
      try {
        const { getEmailConfig } = await import("@/lib/email/email-config");
        const { sendAdminNotification, sendEmail } = await import("@/lib/email/email-service");
        const { renderBaseEmailTemplate } = await import(
          "@/lib/email/email-templates/base-template"
        );
        const cfg = getEmailConfig();
        const actionUrl = params.link
          ? params.link.startsWith("http")
            ? params.link
            : `${cfg.siteUrl}${params.link}`
          : cfg.siteUrl;
        const dedupeKey = `${params.recipientType}:${params.recipientId || "admin"}:${
          params.entityId || params.title
        }`;

        if (params.recipientType === "admin") {
          await sendAdminNotification(
            {
              badge: params.type || "Admin Alert",
              heading: params.title,
              intro: params.message,
              ctaLabel: "Open in Admin Panel",
              ctaUrl: actionUrl,
            },
            {
              emailType: String(params.type || "admin_notification"),
              relatedEntityType: params.entityType,
              relatedEntityId: params.entityId,
              dedupeKey,
            }
          );
          return;
        }

        if (!params.recipientId) return;
        let toEmail = "";
        let recipientName = "";

        if (params.recipientType === "team") {
          const { TeamMember } = await import("@/models/TeamMember");
          const tm = await TeamMember.findById(params.recipientId)
            .select("name email notificationPreferences")
            .lean();
          if (!tm?.email || tm.notificationPreferences?.email === false) return;
          toEmail = tm.email;
          recipientName = tm.name;
        } else if (params.recipientType === "client") {
          const { Client } = await import("@/models/Client");
          const cl = await Client.findById(params.recipientId).select("name email").lean();
          if (!cl?.email) return;
          toEmail = cl.email;
          recipientName = cl.name;
        }

        if (!toEmail) return;
        const rendered = renderBaseEmailTemplate({
          badge: String(params.type || "Update").replace(/_/g, " "),
          heading: params.title,
          recipientName,
          intro: params.message,
          ctaLabel: "Open Workspace",
          ctaUrl: actionUrl,
          siteUrl: cfg.siteUrl,
        });

        await sendEmail({
          to: toEmail,
          subject: params.title,
          html: rendered.html,
          text: rendered.text,
          emailType: String(params.type || "notification"),
          relatedUserId: params.recipientId,
          relatedEntityType: params.entityType,
          relatedEntityId: params.entityId,
          dedupeKey,
        });
      } catch {
        // Email failures must never break core application operations
      }
    };

    try {
      after(dispatchEmail);
    } catch {
      void dispatchEmail();
    }
  }

  return notif;
}
