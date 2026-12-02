import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { Notification } from "@/models/Notification";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  let pendingEnquiriesCount = 0;
  let unreadNotificationsCount = 0;

  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      [pendingEnquiriesCount, unreadNotificationsCount] = await Promise.all([
        Enquiry.countDocuments({ status: "new", archived: { $ne: true } }),
        Notification.countDocuments({
          $or: [{ recipientType: "admin" }, { recipientType: { $exists: false } }],
          isRead: false,
        }),
      ]);
    }
  } catch {
    // non-fatal
  }

  return (
    <AdminShell
      user={user}
      pendingEnquiriesCount={pendingEnquiriesCount}
      unreadNotificationsCount={unreadNotificationsCount}
    >
      {children}
    </AdminShell>
  );
}
