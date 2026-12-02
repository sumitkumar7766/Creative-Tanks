import React from "react";
import { redirect } from "next/navigation";
import { getTeamSessionUser } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";
import PortalShell from "@/components/shared/PortalShell";

export const dynamic = "force-dynamic";

export default async function ProtectedTeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const member = await getTeamSessionUser();
  if (!member) {
    redirect("/team/login");
  }

  let unreadCount = 0;
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      unreadCount = await Notification.countDocuments({
        recipientType: "team",
        recipientId: member.id,
        isRead: false,
      });
    }
  } catch {
    // non-fatal
  }

  return (
    <PortalShell
      portalTitle="CREATIVE TANKS"
      portalBadge="Team Workspace"
      userName={member.name}
      userSub={member.designation || member.email}
      logoutEndpoint="/api/team/auth/logout"
      navItems={[
        { label: "Dashboard", href: "/team/dashboard", icon: "dashboard" },
        { label: "My Tasks", href: "/team/tasks", icon: "tasks" },
        { label: "My Projects", href: "/team/projects", icon: "projects" },
        { label: "My Events", href: "/team/events", icon: "events" },
        { label: "Event Archive", href: "/team/events/archive", icon: "archive" },
        { label: "Hackathons", href: "/team/hackathons", icon: "hackathons" },
        { label: "Achievements & Cards", href: "/team/achievements", icon: "achievements" },
        { label: "Calendar", href: "/team/calendar", icon: "calendar" },
        { label: "Public Portfolio", href: "/team/portfolio", icon: "portfolio" },
        { label: "Notifications", href: "/team/notifications", icon: "notifications", badge: unreadCount },
        { label: "My Profile", href: "/team/profile", icon: "profile" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
