import React from "react";
import { redirect } from "next/navigation";
import { getClientSessionUser } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Notification } from "@/models/Notification";
import PortalShell from "@/components/shared/PortalShell";

export const dynamic = "force-dynamic";

export default async function ProtectedClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const client = await getClientSessionUser();
  if (!client) {
    redirect("/client/login");
  }

  let unreadCount = 0;
  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      unreadCount = await Notification.countDocuments({
        recipientType: "client",
        recipientId: client.id,
        isRead: false,
      });
    }
  } catch {
    // non-fatal
  }

  return (
    <PortalShell
      portalTitle="CREATIVE TANKS"
      portalBadge="Client Portal"
      userName={client.name}
      userSub={client.company || client.email}
      logoutEndpoint="/api/client/auth/logout"
      navItems={[
        { label: "Dashboard", href: "/client/dashboard", icon: "dashboard" },
        { label: "My Projects", href: "/client/projects", icon: "projects" },
        { label: "Notifications", href: "/client/notifications", icon: "notifications", badge: unreadCount },
        { label: "Profile", href: "/client/profile", icon: "profile" },
      ]}
    >
      {children}
    </PortalShell>
  );
}
