import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";
import { Project } from "@/models/Project";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { Notification } from "@/models/Notification";
import { TeamMember } from "@/models/TeamMember";
import { sanitizeProjectForTeam } from "@/lib/portal-access";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const memberId = auth.member.id;
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const [memberProfile, tasks, projects, recentReports, notifications] = await Promise.all([
    TeamMember.findById(memberId).select("availabilityStatus maxActiveTasks").lean(),
    Task.find({ assignedTo: memberId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
    Project.find({
      $or: [{ projectManagerId: memberId }, { "teamAssignments.memberId": memberId }],
    })
      .sort({ updatedAt: -1 })
      .lean(),
    DailyProgressReport.find({ memberId }).sort({ date: -1 }).limit(8).lean(),
    Notification.find({ recipientType: "team", recipientId: memberId })
      .sort({ createdAt: -1 })
      .limit(15)
      .lean(),
  ]);

  const todaysTasks = tasks.filter(
    (t: any) => t.status !== "Completed" && t.dueDate && new Date(t.dueDate) <= endOfToday
  );
  const pendingTasks = tasks.filter((t: any) => t.status !== "Completed");
  const completedTasks = tasks.filter((t: any) => t.status === "Completed");
  const overdueTasks = pendingTasks.filter((t: any) => t.dueDate && new Date(t.dueDate) < now);

  return NextResponse.json({
    success: true,
    data: {
      member: auth.member,
      summary: {
        todaysTasks: todaysTasks.length,
        pendingTasks: pendingTasks.length,
        completedTasks: completedTasks.length,
        overdueTasks: overdueTasks.length,
        activeProjects: projects.length,
        maxActiveTasks: memberProfile?.maxActiveTasks || 6,
        availabilityStatus: memberProfile?.availabilityStatus || "available",
      },
      tasks,
      projects: projects.map(sanitizeProjectForTeam),
      recentReports,
      notifications,
      unreadNotificationsCount: notifications.filter((n: any) => !n.isRead).length,
    },
  });
}
