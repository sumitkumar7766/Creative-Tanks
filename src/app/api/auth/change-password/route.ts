import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, verifyPassword, hashPassword } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";
import { logActivity } from "@/lib/activity";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const { currentPassword, newPassword, name, phone } = await req.json();
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const dbUser = await AdminUser.findById(auth.user.id);
    if (!dbUser) {
      return NextResponse.json({ success: false, error: "User record not found" }, { status: 404 });
    }

    if (newPassword) {
      if (!currentPassword || String(newPassword).length < 8) {
        return NextResponse.json(
          { success: false, error: "Provide current password and new password (min 8 chars)." },
          { status: 400 }
        );
      }
      const valid = await verifyPassword(String(currentPassword), dbUser.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { success: false, error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      dbUser.passwordHash = await hashPassword(String(newPassword));
      dbUser.mustChangePassword = false;
    }

    if (name && String(name).trim().length >= 2) {
      dbUser.name = String(name).trim();
    }
    if (phone !== undefined) {
      dbUser.phone = String(phone).trim();
    }

    await dbUser.save();

    await logActivity({
      user: auth.user,
      action: newPassword ? "password_changed" : "profile_updated",
      entityType: "user",
      entityId: dbUser._id.toString(),
      details: `${dbUser.email} updated account security/profile`,
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      message: newPassword ? "Password updated successfully." : "Profile updated successfully.",
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
