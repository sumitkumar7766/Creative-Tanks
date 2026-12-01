import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { ensureDatabaseBootstrapped } from "@/lib/db-seed";
import { AdminUser } from "@/models/AdminUser";
import { verifyPassword, signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";
import { AdminRoleSlug, ROLE_DEFAULT_PERMISSIONS } from "@/lib/permissions";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many login attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    await ensureDatabaseBootstrapped();

    let user: any = null;
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      user = await AdminUser.findOne({ email: cleanEmail });
      if (user && !user.isActive) {
        return NextResponse.json(
          { success: false, error: "This administrator account has been disabled." },
          { status: 403 }
        );
      }
      if (user && user.lockUntil && user.lockUntil > new Date()) {
        return NextResponse.json(
          { success: false, error: "Account temporarily locked due to failed attempts. Try later." },
          { status: 429 }
        );
      }
    }

    const defaultEmail = (process.env.ADMIN_DEFAULT_EMAIL || "admin@creativetanks.com").toLowerCase();
    const defaultPass = process.env.ADMIN_DEFAULT_PASSWORD || "CreativeAdmin2026!";
    let isValid = false;

    if (user) {
      isValid = await verifyPassword(String(password), user.passwordHash);
      if (!isValid && db && isDbConnected()) {
        const attempts = (user.loginAttempts || 0) + 1;
        const update: any = { loginAttempts: attempts };
        if (attempts >= 5) {
          update.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await AdminUser.findByIdAndUpdate(user._id, update);
      }
    } else if ((!db || !isDbConnected()) && cleanEmail === defaultEmail && password === defaultPass) {
      isValid = true;
      user = {
        _id: "default_super_admin",
        name: "Sumit Kumar (Super Admin)",
        email: defaultEmail,
        role: "super_admin",
        permissions: ["all"],
      };
    }

    if (!isValid || !user) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    resetRateLimit(`login:${ip}`);

    if (db && isDbConnected() && user._id !== "default_super_admin") {
      await AdminUser.findByIdAndUpdate(user._id, {
        lastLogin: new Date(),
        loginAttempts: 0,
        $unset: { lockUntil: 1 },
      });
    }

    const role = (user.role || "super_admin") as AdminRoleSlug;
    const permissions =
      user.permissions && user.permissions.length > 0
        ? user.permissions
        : ROLE_DEFAULT_PERMISSIONS[role] || [];

    const sessionPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role,
      permissions,
      avatar: user.avatar,
    };

    const token = signToken(sessionPayload);

    await logActivity({
      user: sessionPayload,
      action: "login",
      entityType: "auth",
      entityId: sessionPayload.id,
      details: `${sessionPayload.name} signed into Admin Control Center`,
      ip,
    });

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      user: sessionPayload,
    });

    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login API error:", error);
    return NextResponse.json({ success: false, error: "Authentication failed" }, { status: 500 });
  }
}
