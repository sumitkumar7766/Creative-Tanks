import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Client } from "@/models/Client";
import { TeamMember } from "@/models/TeamMember";
import { AccountInvitation } from "@/models/AccountInvitation";
import { issueAccountInvitation } from "@/lib/invitations";
import { sendClientNotification, sendTeamNotification } from "@/lib/email/email-service";
import { logActivity } from "@/lib/activity";
import { getClientIp, sanitizeInput } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const body = sanitizeInput(await req.json());
    const userType = body.userType === "team" ? "team" : "client";
    const targetId = String(body.targetId || "").trim();
    if (!targetId) {
      return NextResponse.json({ success: false, error: "targetId is required" }, { status: 400 });
    }

    let target: any = null;
    if (userType === "client") {
      target = await Client.findById(targetId);
    } else {
      target = await TeamMember.findById(targetId);
    }
    if (!target || !target.email) {
      return NextResponse.json(
        { success: false, error: "Account not found or missing email address" },
        { status: 404 }
      );
    }

    const { activationUrl, expiresAt } = await issueAccountInvitation({
      userType,
      targetId: target._id.toString(),
      email: target.email,
      createdBy: auth.user.id,
      ttlHours: 48,
    });

    target.accountStatus = "invited";
    target.invitedAt = new Date();
    await target.save();

    const emailRes =
      userType === "client"
        ? await sendClientNotification(
            target.email,
            "client-invitation",
            {
              recipientName: target.name,
              company: target.company,
              activationUrl,
              expiresIn: "48 hours",
            },
            {
              relatedUserId: target._id.toString(),
              relatedEntityType: "client",
              relatedEntityId: target._id.toString(),
              skipDevGuard: true,
            }
          ).catch((err) => ({ sent: false, error: err?.message }))
        : await sendTeamNotification(
            target.email,
            "team-invitation",
            {
              recipientName: target.name,
              designation: target.designation,
              activationUrl,
              expiresIn: "48 hours",
            },
            {
              relatedUserId: target._id.toString(),
              relatedEntityType: "team",
              relatedEntityId: target._id.toString(),
              skipDevGuard: true,
            }
          ).catch((err) => ({ sent: false, error: err?.message }));

    await logActivity({
      user: auth.user,
      action: `${userType}_invitation_sent`,
      entityType: userType,
      entityId: target._id.toString(),
      details: `Issued activation invitation for ${target.name} (${target.email})`,
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: emailRes.sent
        ? `Invitation email sent to ${target.email} via Resend!`
        : `Activation link generated (${(emailRes as any).error || "configure RESEND_API_KEY to auto-email"}).`,
      data: {
        activationUrl,
        expiresAt,
        emailSent: Boolean(emailRes.sent),
        accountStatus: target.accountStatus,
      },
    });
  } catch (err) {
    console.error("Invitation issue error:", err);
    return NextResponse.json({ success: false, error: "Failed to issue invitation" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const userType = searchParams.get("userType") === "team" ? "team" : "client";
    const targetId = searchParams.get("targetId") || "";

    await AccountInvitation.updateMany(
      { userType, targetId, usedAt: { $exists: false }, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } }
    );

    if (userType === "client") {
      await Client.findByIdAndUpdate(targetId, { accountStatus: "pending_invitation" });
    } else {
      await TeamMember.findByIdAndUpdate(targetId, { accountStatus: "pending_invitation" });
    }

    await logActivity({
      user: auth.user,
      action: `${userType}_invitation_revoked`,
      entityType: userType,
      entityId: targetId,
      details: `Revoked active invitation for ${userType} ${targetId}`,
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, message: "Invitation revoked" });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to revoke invitation" }, { status: 500 });
  }
}
