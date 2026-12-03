import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { EmailLog, EmailDeliveryStatus } from "@/models/EmailLog";
import { verifyResendWebhookSignature } from "@/lib/email/resend";

const EVENT_STATUS_MAP: Record<string, EmailDeliveryStatus> = {
  "email.sent": "Sent",
  "email.delivered": "Sent",
  "email.delivery_delayed": "Delivery Delayed",
  "email.bounced": "Bounced",
  "email.failed": "Failed",
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  const verified = verifyResendWebhookSignature(rawBody, {
    svixId: req.headers.get("svix-id"),
    svixTimestamp: req.headers.get("svix-timestamp"),
    svixSignature: req.headers.get("svix-signature"),
  });

  if (!verified) {
    return NextResponse.json({ success: false, error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: any = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = String(payload?.type || "");
  const resendEmailId = String(payload?.data?.email_id || payload?.data?.id || "");
  const mappedStatus = EVENT_STATUS_MAP[eventType];

  if (!resendEmailId || !mappedStatus) {
    return NextResponse.json({ success: true, ignored: true });
  }

  const db = await connectToDatabase();
  if (db && isDbConnected()) {
    await EmailLog.findOneAndUpdate(
      { resendEmailId },
      {
        status: mappedStatus,
        ...(mappedStatus === "Failed" || mappedStatus === "Bounced"
          ? { errorMessage: payload?.data?.bounce?.message || payload?.data?.reason || eventType }
          : {}),
      }
    );
  }

  return NextResponse.json({ success: true, updatedStatus: mappedStatus });
}
