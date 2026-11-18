import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AdminUser } from "@/models/AdminUser";
import { verifyPassword, signToken, AUTH_COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    let user: any = null;

    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      user = await AdminUser.findOne({ email: cleanEmail, isActive: true });
    }

    // Default admin fallback for initial setup or offline development
    const defaultEmail = (process.env.ADMIN_DEFAULT_EMAIL || "admin@creativetanks.com").toLowerCase();
    const defaultPass = process.env.ADMIN_DEFAULT_PASSWORD || "CreativeAdmin2026!";

    let isValid = false;

    if (user) {
      isValid = await verifyPassword(password, user.passwordHash);
    } else if (cleanEmail === defaultEmail && password === defaultPass) {
      isValid = true;
      user = {
        _id: "default_super_admin",
        name: "Sumit Kumar (Super Admin)",
        email: defaultEmail,
        role: "super_admin",
        permissions: ["all"],
      };
    }

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const sessionPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      permissions: user.permissions || ["all"],
    };

    const token = signToken(sessionPayload);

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
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login API error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
