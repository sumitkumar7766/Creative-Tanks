import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { EmailLog } from "@/models/EmailLog";
import { Notification } from "@/models/Notification";
import { getEmailConfig } from "./email-config";
import { getResendClient } from "./resend";
import {
  buildEmailFromTemplate,
  EmailTemplateName,
  TemplatePayloadMap,
} from "./email-templates/templates";

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  emailType?: string;
  templateName?: string;
  relatedUserId?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  dedupeKey?: string;
  dedupeWindowMinutes?: number;
  isTest?: boolean;
  skipDevGuard?: boolean;
}

export interface SendEmailResult {
  sent: boolean;
  deferred?: boolean;
  skippedDuplicate?: boolean;
  devModeSimulated?: boolean;
  resendEmailId?: string;
  logId?: string;
  error?: string;
}

function isTransientResendError(err: any): boolean {
  const status = Number(err?.statusCode || err?.status || 0);
  if (status === 429 || status >= 500) return true;
  const msg = String(err?.message || "").toLowerCase();
  return msg.includes("timeout") || msg.includes("network") || msg.includes("econnreset");
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getEmailUsageStats() {
  const cfg = getEmailConfig();
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) {
    return { dailyUsed: 0, monthlyUsed: 0, dailyLimit: cfg.dailyLimit, monthlyLimit: cfg.monthlyLimit };
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const countedStatuses = { $in: ["Sent", "Sending", "Delivery Delayed"] as const };

  const [dailyUsed, monthlyUsed] = await Promise.all([
    EmailLog.countDocuments({ createdAt: { $gte: startOfDay }, status: countedStatuses }),
    EmailLog.countDocuments({ createdAt: { $gte: startOfMonth }, status: countedStatuses }),
  ]);

  return {
    dailyUsed,
    monthlyUsed,
    dailyLimit: cfg.dailyLimit,
    monthlyLimit: cfg.monthlyLimit,
  };
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
  const cfg = getEmailConfig();
  const recipient = String(opts.to || "").trim().toLowerCase();
  if (!recipient || !recipient.includes("@")) {
    return { sent: false, error: "Invalid recipient email address." };
  }

  const db = await connectToDatabase();
  const dbReady = Boolean(db && isDbConnected());

  // 1. Duplicate email prevention
  if (dbReady && opts.dedupeKey && !opts.isTest) {
    const windowMins = opts.dedupeWindowMinutes ?? 15;
    const since = new Date(Date.now() - windowMins * 60 * 1000);
    const existing = await EmailLog.findOne({
      dedupeKey: opts.dedupeKey,
      recipient,
      createdAt: { $gte: since },
      status: { $in: ["Sent", "Sending", "Queued"] },
    }).lean();
    if (existing) {
      return { sent: false, skippedDuplicate: true, logId: existing._id.toString() };
    }
  }

  // 2. Free-plan quota protection (daily & monthly configurable limits)
  if (dbReady && !opts.isTest) {
    const usage = await getEmailUsageStats();
    if (usage.dailyUsed >= usage.dailyLimit || usage.monthlyUsed >= usage.monthlyLimit) {
      const reason = `Email quota reached (Daily ${usage.dailyUsed}/${usage.dailyLimit}, Monthly ${usage.monthlyUsed}/${usage.monthlyLimit}).`;
      const deferredLog = await EmailLog.create({
        recipient,
        sender: cfg.from,
        subject: opts.subject,
        emailType: opts.emailType || "notification",
        templateName: opts.templateName,
        relatedUserId: opts.relatedUserId,
        relatedEntityType: opts.relatedEntityType,
        relatedEntityId: opts.relatedEntityId,
        provider: "resend",
        status: "Deferred",
        dedupeKey: opts.dedupeKey,
        errorMessage: reason,
      }).catch(() => null);

      // Preserve admin awareness via in-app notification without breaking app flow
      await Notification.create({
        recipientType: "admin",
        type: "system",
        title: "Email Quota Reached — Delivery Deferred",
        message: `${reason} In-app notifications remain active.`,
        link: "/admin/notifications",
        isRead: false,
      }).catch(() => null);

      return { sent: false, deferred: true, logId: deferredLog?._id?.toString(), error: reason };
    }
  }

  // 3. Development mode guard (unless admin test or EMAIL_ALLOW_DEV_SEND=true)
  if (cfg.devMode && !opts.skipDevGuard) {
    const devLog = dbReady
      ? await EmailLog.create({
          recipient,
          sender: cfg.from,
          subject: opts.subject,
          emailType: opts.emailType || "notification",
          templateName: opts.templateName,
          relatedUserId: opts.relatedUserId,
          relatedEntityType: opts.relatedEntityType,
          relatedEntityId: opts.relatedEntityId,
          provider: "resend",
          status: "Deferred",
          dedupeKey: opts.dedupeKey,
          isTest: opts.isTest,
          errorMessage: "Development mode active (set EMAIL_ALLOW_DEV_SEND=true to send live emails in dev).",
        }).catch(() => null)
      : null;
    return {
      sent: false,
      devModeSimulated: true,
      logId: devLog?._id?.toString(),
      error: "Skipped live send in development mode.",
    };
  }

  // 4. Validate Resend client
  const resend = getResendClient();
  if (!resend) {
    const errMsg = "RESEND_API_KEY is not configured.";
    const failLog = dbReady
      ? await EmailLog.create({
          recipient,
          sender: cfg.from,
          subject: opts.subject,
          emailType: opts.emailType || "notification",
          templateName: opts.templateName,
          relatedUserId: opts.relatedUserId,
          relatedEntityType: opts.relatedEntityType,
          relatedEntityId: opts.relatedEntityId,
          provider: "resend",
          status: "Failed",
          isTest: opts.isTest,
          errorMessage: errMsg,
        }).catch(() => null)
      : null;
    return { sent: false, logId: failLog?._id?.toString(), error: errMsg };
  }

  // Create Queued log record first
  const logDoc = dbReady
    ? await EmailLog.create({
        recipient,
        sender: cfg.from,
        subject: opts.subject,
        emailType: opts.emailType || "notification",
        templateName: opts.templateName,
        relatedUserId: opts.relatedUserId,
        relatedEntityType: opts.relatedEntityType,
        relatedEntityId: opts.relatedEntityId,
        provider: "resend",
        status: "Sending",
        dedupeKey: opts.dedupeKey,
        isTest: opts.isTest,
      }).catch(() => null)
    : null;

  // 5. Exponential backoff retry for transient errors (max 2 retries, no infinite loops)
  let lastError = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await resend.emails.send({
        from: cfg.from,
        to: [recipient],
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      });

      if (response.error) {
        lastError = response.error.message || "Resend API rejected email";
        if (attempt < 2 && isTransientResendError(response.error)) {
          await sleep(400 * Math.pow(2, attempt));
          continue;
        }
        break;
      }

      const resendId = response.data?.id || "";
      if (logDoc) {
        logDoc.resendEmailId = resendId;
        logDoc.status = "Sent";
        logDoc.sentAt = new Date();
        await logDoc.save().catch(() => null);
      }

      return { sent: true, resendEmailId: resendId, logId: logDoc?._id?.toString() };
    } catch (err: any) {
      lastError = err?.message || "Network failure communicating with Resend";
      if (attempt < 2 && isTransientResendError(err)) {
        await sleep(400 * Math.pow(2, attempt));
        continue;
      }
      break;
    }
  }

  if (logDoc) {
    logDoc.status = "Failed";
    logDoc.errorMessage = lastError;
    await logDoc.save().catch(() => null);
  }
  return { sent: false, logId: logDoc?._id?.toString(), error: lastError };
}

export async function sendTemplateEmail<T extends EmailTemplateName>(
  templateName: T,
  to: string,
  data: TemplatePayloadMap[T],
  meta?: Omit<SendEmailOptions, "to" | "subject" | "html" | "text" | "templateName">
): Promise<SendEmailResult> {
  const cfg = getEmailConfig();
  const built = buildEmailFromTemplate(templateName, data, cfg.siteUrl);
  return sendEmail({
    ...meta,
    to,
    subject: built.subject,
    html: built.html,
    text: built.text,
    templateName,
  });
}

export async function sendAdminNotification(
  data: TemplatePayloadMap["admin-notification"],
  meta?: Omit<SendEmailOptions, "to" | "subject" | "html" | "text" | "templateName">
): Promise<SendEmailResult> {
  const cfg = getEmailConfig();
  if (!cfg.adminEmail) {
    return { sent: false, error: "ADMIN_NOTIFICATION_EMAIL is not configured." };
  }
  return sendTemplateEmail("admin-notification", cfg.adminEmail, data, {
    ...meta,
    emailType: meta?.emailType || "admin_notification",
  });
}

export async function sendTeamNotification<T extends EmailTemplateName>(
  to: string,
  templateName: T,
  data: TemplatePayloadMap[T],
  meta?: Omit<SendEmailOptions, "to" | "subject" | "html" | "text" | "templateName">
): Promise<SendEmailResult> {
  return sendTemplateEmail(templateName, to, data, {
    ...meta,
    emailType: meta?.emailType || "team_notification",
  });
}

export async function sendClientNotification<T extends EmailTemplateName>(
  to: string,
  templateName: T,
  data: TemplatePayloadMap[T],
  meta?: Omit<SendEmailOptions, "to" | "subject" | "html" | "text" | "templateName">
): Promise<SendEmailResult> {
  return sendTemplateEmail(templateName, to, data, {
    ...meta,
    emailType: meta?.emailType || "client_notification",
  });
}
