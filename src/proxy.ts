import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = request.cookies.get("ct_admin_token")?.value;
    if (!token) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (
    pathname.startsWith("/client") &&
    pathname !== "/client/login" &&
    !pathname.startsWith("/client/activate")
  ) {
    const token = request.cookies.get("ct_client_token")?.value;
    if (!token) {
      const loginUrl = new URL("/client/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (
    pathname.startsWith("/team/") &&
    pathname !== "/team/login" &&
    !pathname.startsWith("/team/activate") &&
    // Allow public team portfolio pages /team/[username] while protecting workspace routes
    [
      "/team/dashboard",
      "/team/tasks",
      "/team/projects",
      "/team/events",
      "/team/hackathons",
      "/team/achievements",
      "/team/profile",
      "/team/portfolio",
      "/team/notifications",
      "/team/calendar",
    ].some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"))
  ) {
    const token = request.cookies.get("ct_team_token")?.value;
    if (!token) {
      const loginUrl = new URL("/team/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*", "/team/:path*"],
};
