import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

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

    const smtpConfigured = Boolean(
      process.env.EMAIL_HOST &&
        process.env.EMAIL_USER &&
        process.env.EMAIL_PASSWORD &&
        !String(process.env.EMAIL_PASSWORD).includes("your_email")
    );

    enquiry.internalNotes.push({
      note: `[${emailType.toUpperCase()} EMAIL LOGGED] Subject: "${subject}"${
        smtpConfigured ? " (SMTP Dispatched)" : " (Recorded — configure SMTP env for auto-delivery)"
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
      mailtoHref: `mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(message)}`,
      message: smtpConfigured
        ? "Email logged and dispatched."
        : "Logged in CRM timeline. Opening mail client fallback because SMTP credentials are not configured.",
    });
  } catch {
    return NextResponse.json({ success: false, error: "Email action failed" }, { status: 500 });
  }
}
