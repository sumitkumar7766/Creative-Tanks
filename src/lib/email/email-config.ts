import { getSiteUrl } from "@/lib/site-url";

export interface EmailRuntimeConfig {
  provider: "resend";
  apiKeyConfigured: boolean;
  from: string;
  adminEmail: string;
  siteUrl: string;
  dailyLimit: number;
  monthlyLimit: number;
  devMode: boolean;
  allowDevSend: boolean;
  webhookSecretConfigured: boolean;
  warnings: string[];
}

export function getEmailConfig(): EmailRuntimeConfig {
  const apiKey = process.env.RESEND_API_KEY || "";
  const from =
    process.env.EMAIL_FROM || "Creative Tanks <notifications@creativetanks.online>";
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "";
  const resolvedSiteUrl = getSiteUrl();
  const siteUrl =
    resolvedSiteUrl.includes("localhost") || resolvedSiteUrl.includes("127.0.0.1")
      ? "https://www.creativetanks.online"
      : resolvedSiteUrl;

  const dailyLimit = Math.max(1, Number(process.env.EMAIL_DAILY_LIMIT || 90));
  const monthlyLimit = Math.max(1, Number(process.env.EMAIL_MONTHLY_LIMIT || 2800));
  const isProd = process.env.NODE_ENV === "production";
  const allowDevSend = process.env.EMAIL_ALLOW_DEV_SEND === "true";
  const devMode = !isProd && !allowDevSend;

  const warnings: string[] = [];
  if (!apiKey || apiKey.includes("xxxx")) {
    warnings.push("RESEND_API_KEY is missing or placeholder.");
  }
  if (!adminEmail) {
    warnings.push("ADMIN_NOTIFICATION_EMAIL is not configured.");
  }
  if (isProd && from.includes("onboarding@resend.dev")) {
    warnings.push("Production sender should use verified domain notifications@creativetanks.com.");
  }

  return {
    provider: "resend",
    apiKeyConfigured: Boolean(apiKey && !apiKey.includes("xxxx")),
    from,
    adminEmail,
    siteUrl,
    dailyLimit,
    monthlyLimit,
    devMode,
    allowDevSend,
    webhookSecretConfigured: Boolean(process.env.RESEND_WEBHOOK_SECRET),
    warnings,
  };
}
