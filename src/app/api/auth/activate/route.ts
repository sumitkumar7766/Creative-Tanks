import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { verifyInvitationToken } from "@/lib/invitations";
import { hashPassword } from "@/lib/auth";
import { Client } from "@/models/Client";
import { TeamMember } from "@/models/TeamMember";
import { sendPortalNotification } from "@/lib/project-progress";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendClientNotification, sendTeamNotification } from "@/lib/email/email-service";
import { getEmailConfig } from "@/lib/email/email-config";

export async function GET(req: NextRequest) {
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";
    const userType = searchParams.get("type") as "client" | "team" | undefined;
    const inv = await verifyInvitationToken(token, userType);
    if (!inv) {
      return NextResponse.json(
        { success: false, error: "Invitation token is invalid, expired, or has been revoked." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        email: inv.email,
        userType: inv.userType,
        expiresAt: inv.expiresAt,
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Verification failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`activate:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many activation attempts. Try again later." },
      { status: 429 }
    );
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { token, password, userType } = await req.json();
    if (!token || !password || String(password).length < 8) {
      return NextResponse.json(
        { success: false, error: "Valid token and password (minimum 8 characters) are required." },
        { status: 400 }
      );
    }

    const inv = await verifyInvitationToken(String(token), userType);
    if (!inv) {
      return NextResponse.json(
        { success: false, error: "Invitation link is invalid, expired, or already used." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(String(password));
    const now = new Date();

    let accountName = inv.email.split("@")[0];
    if (inv.userType === "client") {
      const cl = await Client.findByIdAndUpdate(inv.targetId, {
        passwordHash,
        accountStatus: "active",
        emailVerified: true,
        portalEnabled: true,
        activatedAt: now,
      });
      if (cl?.name) accountName = cl.name;
    } else {
      const tm = await TeamMember.findByIdAndUpdate(inv.targetId, {
        passwordHash,
        accountStatus: "active",
        activatedAt: now,
      });
      if (tm?.name) accountName = tm.name;
    }

    inv.usedAt = now;
    await inv.save();

    const cfg = getEmailConfig();
    if (inv.userType === "client") {
      void sendClientNotification(inv.email, "welcome", {
        recipientName: accountName,
        portalName: "Creative Tanks Client Portal",
        loginUrl: `${cfg.siteUrl}/client/login`,
      });
    } else {
      void sendTeamNotification(inv.email, "welcome", {
        recipientName: accountName,
        portalName: "Creative Tanks Team Workspace",
        loginUrl: `${cfg.siteUrl}/team/login`,
      });
    }

    await sendPortalNotification({
      recipientType: "admin",
      type: "system",
      title: `${inv.userType === "client" ? "Client" : "Team Member"} Account Activated`,
      message: `${inv.email} has activated their ${inv.userType === "client" ? "Client Portal" : "Team Workspace"} account.`,
      link: inv.userType === "client" ? `/admin/clients/${inv.targetId}` : "/admin/team",
      entityType: inv.userType,
      entityId: inv.targetId,
    });

    return NextResponse.json({
      success: true,
      message: "Account activated successfully! You can now sign in.",
      data: { userType: inv.userType, email: inv.email },
    });
  } catch (err) {
    console.error("Activation error:", err);
    return NextResponse.json({ success: false, error: "Account activation failed" }, { status: 500 });
  }
}
