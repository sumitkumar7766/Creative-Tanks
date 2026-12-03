import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";
import { sendEmail } from "@/lib/email/email-service";
import { renderBaseEmailTemplate } from "@/lib/email/email-templates/base-template";
import { getEmailConfig } from "@/lib/email/email-config";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const enquiry = await Enquiry.findOne(query);
    if (!enquiry) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    const body = sanitizeInput(await req.json());
    const emailType = body.emailType || "quotation";
    const subject = body.subject || `Creative Tanks Quotation — ${enquiry.enquiryId}`;
    const message = body.message || "";

    const cfg = getEmailConfig();
    const rendered = renderBaseEmailTemplate({
      badge: emailType.toUpperCase(),
      heading: subject,
      recipientName: enquiry.name,
      intro: message || `Regarding your enquiry (${enquiry.enquiryId}) with Creative Tanks.`,
      details: [
        { label: "Enquiry ID", value: enquiry.enquiryId },
        { label: "Service", value: enquiry.serviceCategory || "General" },
        { label: "Package", value: enquiry.selectedPackage || "Custom" },
      ],
      siteUrl: cfg.siteUrl,
    });

    const emailRes = await sendEmail({
      to: enquiry.email,
      subject,
      html: rendered.html,
      text: rendered.text,
      emailType: `enquiry_${emailType}`,
      relatedEntityType: "enquiry",
      relatedEntityId: enquiry._id.toString(),
    });

    const smtpConfigured = emailRes.sent;

    enquiry.internalNotes.push({
      note: `[${emailType.toUpperCase()} EMAIL LOGGED] Subject: "${subject}"${
        emailRes.sent
          ? ` (Resend Dispatched: ${emailRes.resendEmailId})`
          : ` (Recorded — ${emailRes.error || "configure RESEND_API_KEY for auto-delivery"})`
      }. ${message ? message.slice(0, 120) : ""}`,
      author: auth.user.name,
      createdAt: new Date(),
    });

    if (emailType === "quotation" && enquiry.status === "new") {
      enquiry.status = "quotation_sent";
    }
    await enquiry.save();

    await logActivity({
      user: auth.user,
      action: `enquiry_${emailType}_email`,
      entityType: "enquiry",
      entityId: enquiry._id.toString(),
      details: `Prepared ${emailType} email for ${enquiry.email} (${enquiry.enquiryId})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      smtpConfigured,
      resendEmailId: emailRes.resendEmailId,
      mailtoHref: `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(message)}`,
      message: emailRes.sent
        ? "Email dispatched via Resend and logged in CRM."
        : `Logged in CRM timeline (${emailRes.error || "mail client fallback"}).`,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Email action failed" }, { status: 500 });
  }
}
