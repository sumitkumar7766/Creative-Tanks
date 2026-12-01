import { NextResponse } from "next/server";
import { CLIENT_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set({ name: CLIENT_COOKIE_NAME, value: "", maxAge: 0, path: "/" });
  return response;
}
