import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { Milestone } from "@/models/Milestone";
import { DailyProgressReport } from "@/models/DailyProgressReport";
import { Notification } from "@/models/Notification";
import { sanitizeProjectForClient } from "@/lib/portal-access";

export async function GET(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const clientId = auth.client.id;
    const rawProjects = await Project.find({ clientId }).sort({ updatedAt: -1 }).lean();
    const projectIds = rawProjects.map((p: any) => p._id.toString());

    const [milestones, approvedUpdates, notifications] = await Promise.all([
      Milestone.find({ projectId: { $in: projectIds }, clientVisible: true })
        .sort({ sequence: 1, dueDate: 1 })
        .lean(),
      DailyProgressReport.find({
        projectId: { $in: projectIds },
        reviewStatus: "approved",
        clientVisible: true,
      })
        .select("projectId projectTitle completedWork workedOn progressPercent date")
        .sort({ date: -1 })
        .limit(8)
        .lean(),
      Notification.find({ recipientType: "client", recipientId: clientId })
        .sort({ createdAt: -1 })
        .limit(15)
        .lean(),
    ]);

    const projects = rawProjects.map((p: any) => {
      const pId = p._id.toString();
      const pMilestones = milestones.filter((m: any) => m.projectId === pId);
      const currentMilestone =
        pMilestones.find((m: any) => ["In Progress", "Awaiting Client Approval"].includes(m.status)) ||
        pMilestones[0];
      const nextMilestone = pMilestones.find((m: any) => m.status === "Upcoming");
      return {
        ...sanitizeProjectForClient(p),
        currentMilestone: currentMilestone?.name || "Initiated",
        nextMilestone: nextMilestone?.name || "Final Delivery",
      };
    });

    const pendingActions: any[] = [];
    for (const m of milestones) {
      if (m.status === "Awaiting Client Approval") {
        pendingActions.push({
          type: "milestone_approval",
          title: `Approve Milestone: ${m.name}`,
          projectId: m.projectId,
          link: `/client/projects/${m.projectId}/milestones`,
        });
      }
    }
    for (const p of projects) {
      if (p.agencyStatus === "Delivered — Awaiting Client Review") {
        pendingActions.push({
          type: "delivery_confirmation",
          title: `Confirm Final Delivery: ${p.title}`,
          projectId: p._id.toString(),
          link: `/client/projects/${p._id}`,
        });
      }
    }

    const totalProjects = projects.length;
    const completedProjects = projects.filter((p: any) => p.agencyStatus === "Completed").length;
    const activeProjects = projects.filter(
      (p: any) => !["Completed", "Cancelled"].includes(p.agencyStatus)
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        client: auth.client,
        summary: {
          totalProjects,
          activeProjects,
          completedProjects,
          pendingActionsCount: pendingActions.length,
        },
        projects,
        approvedUpdates,
        upcomingMilestones: milestones
          .filter((m: any) => !["Completed", "Approved"].includes(m.status))
          .slice(0, 6),
        pendingActions,
        notifications,
        unreadNotificationsCount: notifications.filter((n: any) => !n.isRead).length,
      },
    });
  } catch (err) {
    console.error("Client dashboard error:", err);
    return NextResponse.json({ success: false, error: "Failed to load dashboard" }, { status: 500 });
  }
}
