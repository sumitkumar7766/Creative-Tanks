import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Client } from "@/models/Client";
import { CLIENT_COOKIE_NAME, signPortalToken, verifyPassword } from "@/lib/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  // Temporarily disabled for testing — re-enable before final deployment
  // const rate = checkRateLimit(`client-login:${ip}`, 10, 15 * 60 * 1000);
  // if (!rate.allowed) {
  //   return NextResponse.json(
  //     { success: false, error: "Too many login attempts. Please wait 15 minutes." },
  //     { status: 429 }
  //   );
  // }

  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required." }, { status: 400 });
    }

    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const client = await Client.findOne({ email: String(email).trim().toLowerCase() })
      .select("name email company avatar passwordHash accountStatus portalEnabled")
      .lean();

    if (!client || !client.passwordHash) {
      return NextResponse.json({ success: false, error: "Invalid credentials or account not activated." }, { status: 401 });
    }
    if (client.accountStatus !== "active" || client.portalEnabled === false) {
      return NextResponse.json(
        { success: false, error: `Account is currently ${client.accountStatus}. Contact Creative Tanks support.` },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(String(password), client.passwordHash);
    if (!valid) {
      return NextResponse.json({ success: false, error: "Invalid email or password." }, { status: 401 });
    }

    resetRateLimit(`client-login:${ip}`);
    await Client.findByIdAndUpdate(client._id, { lastLogin: new Date() });

    const sessionUser = {
      id: client._id.toString(),
      email: client.email,
      name: client.name,
      company: client.company,
      avatar: client.avatar,
      portalType: "client" as const,
    };
    const token = signPortalToken(sessionUser);

    const response = NextResponse.json({ success: true, message: "Login successful", user: sessionUser });
    response.cookies.set({
      name: CLIENT_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: "Authentication failed" }, { status: 500 });
  }
}
