import nodemailer from "nodemailer";
import { getWebsiteSettings } from "./data-provider";

export interface EnquiryEmailPayload {
  enquiryId: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  serviceCategory: string;
  selectedPackage: string;
  estimatedPrice: number;
  description: string;
  source?: string;
}

export async function sendEnquiryNotificationEmail(enquiry: EnquiryEmailPayload) {
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) {
    return { sent: false, reason: "SMTP_PASS not configured in .env.local" };
  }

  const settings = await getWebsiteSettings().catch(() => null);
  const host = process.env.SMTP_HOST || settings?.emailConfig?.smtpHost || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || settings?.emailConfig?.smtpPort || 465);
  const user =
    process.env.SMTP_USER || settings?.emailConfig?.smtpUser || "creativetanksteam@gmail.com";
  const to =
    process.env.NOTIFICATION_EMAIL ||
    settings?.emailConfig?.notificationEmail ||
    "creativetanksteam@gmail.com";
  const from = settings?.emailConfig?.fromEmail || `Creative Tanks <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass: smtpPass,
    },
  });

  const subject = `New Project Enquiry (${enquiry.enquiryId}) — ${enquiry.name}`;
  const text = [
    `New Client Enquiry Received`,
    `Enquiry ID: ${enquiry.enquiryId}`,
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone}`,
    enquiry.company ? `Company: ${enquiry.company}` : null,
    `Service: ${enquiry.serviceCategory}`,
    `Package: ${enquiry.selectedPackage}`,
    `Estimated Price: ₹${enquiry.estimatedPrice.toLocaleString("en-IN")}`,
    `Source: ${enquiry.source || "website"}`,
    ``,
    `Description:`,
    enquiry.description,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#08090D;color:#F5F7FA;border-radius:12px;border:1px solid #242C38;">
      <h2 style="color:#FF6B2C;margin-top:0;">New Client Enquiry — ${enquiry.enquiryId}</h2>
      <p><strong>Name:</strong> ${enquiry.name}</p>
      <p><strong>Email:</strong> <a href="mailto:${enquiry.email}" style="color:#FF9B45;">${enquiry.email}</a></p>
      <p><strong>Phone:</strong> ${enquiry.phone}</p>
      ${enquiry.company ? `<p><strong>Company:</strong> ${enquiry.company}</p>` : ""}
      <p><strong>Service:</strong> ${enquiry.serviceCategory} (${enquiry.selectedPackage})</p>
      <p><strong>Estimated Price:</strong> ₹${enquiry.estimatedPrice.toLocaleString("en-IN")}</p>
      <hr style="border-color:#242C38;margin:16px 0;" />
      <p style="white-space:pre-line;color:#CBD5E1;">${enquiry.description}</p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    replyTo: enquiry.email,
    subject,
    text,
    html,
  });

  return { sent: true, to };
}

export async function sendPortalEmail(params: {
  to: string;
  subject: string;
  heading: string;
  bodyText: string;
  ctaLabel?: string;
  ctaUrl?: string;
}) {
  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) {
    return { sent: false, reason: "SMTP_PASS not configured" };
  }

  const settings = await getWebsiteSettings().catch(() => null);
  const host = process.env.SMTP_HOST || settings?.emailConfig?.smtpHost || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || settings?.emailConfig?.smtpPort || 465);
  const user =
    process.env.SMTP_USER || settings?.emailConfig?.smtpUser || "creativetanksteam@gmail.com";
  const from = settings?.emailConfig?.fromEmail || `Creative Tanks <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass: smtpPass },
  });

  const ctaHtml =
    params.ctaLabel && params.ctaUrl
      ? `<p style="margin-top:20px;"><a href="${params.ctaUrl}" style="display:inline-block;padding:12px 24px;background:#FF6B2C;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;">${params.ctaLabel}</a></p>`
      : "";

  await transporter.sendMail({
    from,
    to: params.to,
    subject: params.subject,
    text: `${params.heading}\n\n${params.bodyText}${params.ctaUrl ? `\n\n${params.ctaUrl}` : ""}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#08090D;color:#F5F7FA;border-radius:12px;border:1px solid #242C38;">
        <h2 style="color:#FF6B2C;margin-top:0;">${params.heading}</h2>
        <p style="color:#CBD5E1;line-height:1.6;white-space:pre-line;">${params.bodyText}</p>
        ${ctaHtml}
      </div>
    `,
  });

  return { sent: true, to: params.to };
}
