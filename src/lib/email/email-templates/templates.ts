import { renderBaseEmailTemplate } from "./base-template";

export type EmailTemplateName =
  | "welcome"
  | "team-invitation"
  | "client-invitation"
  | "task-assigned"
  | "task-updated"
  | "event-invitation"
  | "event-update"
  | "password-reset"
  | "project-update"
  | "review-request"
  | "admin-notification";

export interface TemplatePayloadMap {
  welcome: {
    recipientName: string;
    portalName: string;
    loginUrl: string;
  };
  "team-invitation": {
    recipientName: string;
    designation?: string;
    activationUrl: string;
    expiresIn?: string;
  };
  "client-invitation": {
    recipientName: string;
    company?: string;
    activationUrl: string;
    expiresIn?: string;
  };
  "task-assigned": {
    recipientName: string;
    taskTitle: string;
    workspaceName: string;
    assignedBy: string;
    priority: string;
    dueDate?: string;
    taskUrl: string;
  };
  "task-updated": {
    recipientName: string;
    taskTitle: string;
    status: string;
    updatedBy: string;
    note?: string;
    taskUrl: string;
  };
  "event-invitation": {
    recipientName: string;
    eventName: string;
    organizer: string;
    eventDate?: string;
    teamName?: string;
    role: string;
    eventUrl: string;
  };
  "event-update": {
    recipientName?: string;
    eventName: string;
    updateTitle: string;
    summary: string;
    eventUrl: string;
  };
  "password-reset": {
    recipientName: string;
    resetUrl?: string;
    isConfirmation?: boolean;
    loginUrl?: string;
  };
  "project-update": {
    recipientName: string;
    projectTitle: string;
    stage: string;
    summary: string;
    projectUrl: string;
  };
  "review-request": {
    recipientName: string;
    projectTitle: string;
    reviewUrl: string;
  };
  "admin-notification": {
    badge?: string;
    heading: string;
    intro: string;
    details?: { label: string; value: string }[];
    ctaLabel?: string;
    ctaUrl?: string;
  };
}

export function buildEmailFromTemplate<T extends EmailTemplateName>(
  templateName: T,
  data: TemplatePayloadMap[T],
  siteUrl: string
): { subject: string; html: string; text: string } {
  switch (templateName) {
    case "welcome": {
      const d = data as TemplatePayloadMap["welcome"];
      const rendered = renderBaseEmailTemplate({
        badge: "Welcome",
        heading: `Welcome to ${d.portalName}`,
        recipientName: d.recipientName,
        intro: `Your account on ${d.portalName} is now active. You can sign in anytime to track progress, collaborate with the team, and manage deliverables.`,
        ctaLabel: "Open Portal",
        ctaUrl: d.loginUrl,
        securityNotice: "If you did not activate this account, please contact Creative Tanks support immediately.",
        siteUrl,
      });
      return { subject: `Welcome to ${d.portalName}`, ...rendered };
    }

    case "team-invitation": {
      const d = data as TemplatePayloadMap["team-invitation"];
      const portalBase = d.activationUrl.startsWith("http")
        ? new URL(d.activationUrl).origin
        : siteUrl;
      const rendered = renderBaseEmailTemplate({
        badge: "Team Invite",
        heading: "You're Invited to Creative Tanks Team Workspace",
        recipientName: d.recipientName,
        intro:
          "Welcome to Creative Tanks! An administrator has created your Team Workspace account. Click the button below to set your personal password, activate your account, and sign in to access your assigned projects, tasks, and events.",
        details: [
          { label: "Role / Designation", value: d.designation || "Team Member" },
          { label: "Workspace Login URL", value: `${portalBase}/team/login` },
          { label: "Link Validity", value: d.expiresIn || "48 hours (single use)" },
        ],
        ctaLabel: "Set Password & Activate Account",
        ctaUrl: d.activationUrl,
        securityNotice:
          "For your security, this activation link can only be used once and expires automatically. Never share it with anyone.",
        siteUrl: portalBase,
      });
      return { subject: "Set your password & activate your Creative Tanks Team account", ...rendered };
    }

    case "client-invitation": {
      const d = data as TemplatePayloadMap["client-invitation"];
      const portalBase = d.activationUrl.startsWith("http")
        ? new URL(d.activationUrl).origin
        : siteUrl;
      const rendered = renderBaseEmailTemplate({
        badge: "Client Portal",
        heading: "Welcome to the Creative Tanks Client Portal",
        recipientName: d.recipientName,
        intro:
          "Your dedicated Creative Tanks Client Portal account is ready. Click the button below to set your password and activate your account to track project milestones, deliverables, updates, and files in real time.",
        details: [
          ...(d.company ? [{ label: "Organization", value: d.company }] : []),
          { label: "Client Login URL", value: `${portalBase}/client/login` },
          { label: "Invitation Expires", value: d.expiresIn || "48 hours (single use)" },
        ],
        ctaLabel: "Set Password & Activate Portal",
        ctaUrl: d.activationUrl,
        securityNotice:
          "Creative Tanks never sends plaintext passwords over email. Use the secure one-time link above to create your own password.",
        siteUrl: portalBase,
      });
      return { subject: "Set your password & activate your Creative Tanks Client Portal", ...rendered };
    }

    case "task-assigned": {
      const d = data as TemplatePayloadMap["task-assigned"];
      const rendered = renderBaseEmailTemplate({
        badge: "New Task",
        heading: `Task Assigned: ${d.taskTitle}`,
        recipientName: d.recipientName,
        intro: `${d.assignedBy} assigned a new task to you in ${d.workspaceName}.`,
        details: [
          { label: "Task Title", value: d.taskTitle },
          { label: "Project / Event", value: d.workspaceName },
          { label: "Assigned By", value: d.assignedBy },
          { label: "Priority", value: d.priority },
          { label: "Due Date", value: d.dueDate || "Not specified" },
        ],
        ctaLabel: "Open Task",
        ctaUrl: d.taskUrl,
        siteUrl,
      });
      return { subject: `[Task] ${d.taskTitle} — ${d.workspaceName}`, ...rendered };
    }

    case "task-updated": {
      const d = data as TemplatePayloadMap["task-updated"];
      const rendered = renderBaseEmailTemplate({
        badge: d.status,
        heading: `Task Update: ${d.taskTitle}`,
        recipientName: d.recipientName,
        intro: `${d.updatedBy} updated the status of "${d.taskTitle}".`,
        details: [
          { label: "New Status", value: d.status },
          { label: "Updated By", value: d.updatedBy },
          ...(d.note ? [{ label: "Note", value: d.note }] : []),
        ],
        ctaLabel: "View Task",
        ctaUrl: d.taskUrl,
        siteUrl,
      });
      return { subject: `Task ${d.status}: ${d.taskTitle}`, ...rendered };
    }

    case "event-invitation": {
      const d = data as TemplatePayloadMap["event-invitation"];
      const rendered = renderBaseEmailTemplate({
        badge: "Event Team",
        heading: `You're Invited: ${d.eventName}`,
        recipientName: d.recipientName,
        intro: `You have been added to the Creative Tanks event team for ${d.eventName}. Open the Event Workspace to view your tasks, documents, and team roster.`,
        details: [
          { label: "Event Name", value: d.eventName },
          { label: "Organizer", value: d.organizer },
          { label: "Event Date", value: d.eventDate || "See workspace" },
          { label: "Team Name", value: d.teamName || "Creative Tanks" },
          { label: "Your Role", value: d.role },
        ],
        ctaLabel: "Open Event Workspace",
        ctaUrl: d.eventUrl,
        siteUrl,
      });
      return { subject: `Event Team Assignment: ${d.eventName}`, ...rendered };
    }

    case "event-update": {
      const d = data as TemplatePayloadMap["event-update"];
      const rendered = renderBaseEmailTemplate({
        badge: "Event Update",
        heading: d.updateTitle,
        recipientName: d.recipientName,
        intro: d.summary,
        details: [{ label: "Event", value: d.eventName }],
        ctaLabel: "Open Event Workspace",
        ctaUrl: d.eventUrl,
        siteUrl,
      });
      return { subject: `[${d.eventName}] ${d.updateTitle}`, ...rendered };
    }

    case "password-reset": {
      const d = data as TemplatePayloadMap["password-reset"];
      if (d.isConfirmation) {
        const rendered = renderBaseEmailTemplate({
          badge: "Security",
          heading: "Password Updated Successfully",
          recipientName: d.recipientName,
          intro: "Your Creative Tanks account password was recently changed.",
          ctaLabel: "Sign In",
          ctaUrl: d.loginUrl || siteUrl,
          securityNotice:
            "If you did not make this change, contact an administrator immediately.",
          siteUrl,
        });
        return { subject: "Creative Tanks — Password Changed", ...rendered };
      }
      const rendered = renderBaseEmailTemplate({
        badge: "Password Reset",
        heading: "Reset Your Password",
        recipientName: d.recipientName,
        intro: "Use the secure link below to reset your Creative Tanks password.",
        ctaLabel: "Reset Password",
        ctaUrl: d.resetUrl || siteUrl,
        securityNotice: "This link expires shortly and should never be shared.",
        siteUrl,
      });
      return { subject: "Reset your Creative Tanks password", ...rendered };
    }

    case "project-update": {
      const d = data as TemplatePayloadMap["project-update"];
      const rendered = renderBaseEmailTemplate({
        badge: d.stage,
        heading: `Project Update: ${d.projectTitle}`,
        recipientName: d.recipientName,
        intro: d.summary,
        details: [
          { label: "Project", value: d.projectTitle },
          { label: "Current Stage", value: d.stage },
        ],
        ctaLabel: "View Project Progress",
        ctaUrl: d.projectUrl,
        siteUrl,
      });
      return { subject: `Project Update: ${d.projectTitle}`, ...rendered };
    }

    case "review-request": {
      const d = data as TemplatePayloadMap["review-request"];
      const rendered = renderBaseEmailTemplate({
        badge: "Feedback",
        heading: `Share Your Experience on ${d.projectTitle}`,
        recipientName: d.recipientName,
        intro: `Thank you for building with Creative Tanks! "${d.projectTitle}" is ready for your review. Please take a moment to rate and share your feedback from your Client Portal.`,
        ctaLabel: "Submit Project Review",
        ctaUrl: d.reviewUrl,
        siteUrl,
      });
      return { subject: `Review Request: ${d.projectTitle}`, ...rendered };
    }

    case "admin-notification":
    default: {
      const d = data as TemplatePayloadMap["admin-notification"];
      const rendered = renderBaseEmailTemplate({
        badge: d.badge || "Admin Alert",
        heading: d.heading,
        intro: d.intro,
        details: d.details,
        ctaLabel: d.ctaLabel,
        ctaUrl: d.ctaUrl,
        siteUrl,
      });
      return { subject: d.heading, ...rendered };
    }
  }
}
