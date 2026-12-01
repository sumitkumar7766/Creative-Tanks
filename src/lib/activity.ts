import { connectToDatabase, isDbConnected } from "./mongodb";
import { ActivityLog } from "../models/ActivityLog";
import { Notification } from "../models/Notification";
import { SessionUser } from "./auth";

export async function logActivity(params: {
  user: SessionUser | { id?: string; email: string; role?: string };
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  ip?: string;
}) {
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) return;
    await ActivityLog.create({
      action: params.action,
      userId: params.user.id,
      userEmail: params.user.email,
      userRole: params.user.role,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details,
      ip: params.ip,
    });
  } catch (err) {
    console.warn("Activity log write failed:", err);
  }
}

export async function createNotification(params: {
  type:
    | "new_enquiry"
    | "followup_due"
    | "project_published"
    | "media_error"
    | "testimonial_pending"
    | "system"
    | "admin_activity";
  title: string;
  message: string;
  link?: string;
  entityType?: string;
  entityId?: string;
}) {
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) return;
    await Notification.create({
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link,
      entityType: params.entityType,
      entityId: params.entityId,
      isRead: false,
    });
  } catch (err) {
    console.warn("Notification write failed:", err);
  }
}
