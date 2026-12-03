import { sendAdminNotification, sendEmail } from "@/lib/email/email-service";
import { renderBaseEmailTemplate } from "@/lib/email/email-templates/base-template";
import { getEmailConfig } from "@/lib/email/email-config";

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
  const cfg = getEmailConfig();
  const res = await sendAdminNotification(
    {
      badge: "New Enquiry",
      heading: `New Project Enquiry (${enquiry.enquiryId}) — ${enquiry.name}`,
      intro: "A new client project enquiry has been submitted on the Creative Tanks website.",
      details: [
        { label: "Enquiry ID", value: enquiry.enquiryId },
        { label: "Client Name", value: enquiry.name },
        { label: "Email", value: enquiry.email },
        { label: "Phone / WhatsApp", value: enquiry.phone },
        ...(enquiry.company ? [{ label: "Company", value: enquiry.company }] : []),
        { label: "Service", value: `${enquiry.serviceCategory} (${enquiry.selectedPackage})` },
        { label: "Estimated Price", value: `₹${enquiry.estimatedPrice.toLocaleString("en-IN")}` },
        { label: "Source", value: enquiry.source || "website" },
        { label: "Requirements", value: enquiry.description },
      ],
      ctaLabel: "Open Enquiries CRM",
      ctaUrl: `${cfg.siteUrl}/admin/enquiries`,
    },
    {
      emailType: "new_enquiry",
      relatedEntityType: "enquiry",
      relatedEntityId: enquiry.enquiryId,
      dedupeKey: `enquiry:${enquiry.enquiryId}`,
    }
  );

  return { sent: res.sent, to: cfg.adminEmail, reason: res.error };
}

export async function sendPortalEmail(params: {
  to: string;
  subject: string;
  heading: string;
  bodyText: string;
  ctaLabel?: string;
  ctaUrl?: string;
}) {
  const cfg = getEmailConfig();
  const rendered = renderBaseEmailTemplate({
    heading: params.heading,
    intro: params.bodyText,
    ctaLabel: params.ctaLabel,
    ctaUrl: params.ctaUrl,
    siteUrl: cfg.siteUrl,
  });

  const res = await sendEmail({
    to: params.to,
    subject: params.subject,
    html: rendered.html,
    text: rendered.text,
    emailType: "portal_email",
  });

  return { sent: res.sent, to: params.to, reason: res.error };
}
