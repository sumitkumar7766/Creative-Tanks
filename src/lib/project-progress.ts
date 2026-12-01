import { revalidatePath, revalidateTag } from "next/cache";
import { Project } from "../models/Project";
import { Milestone } from "../models/Milestone";
import { Task } from "../models/Task";
import { ProjectActivity } from "../models/ProjectActivity";
import { Notification } from "../models/Notification";

const MILESTONE_STATUS_PROGRESS: Record<string, number> = {
  Approved: 100,
  Completed: 100,
  "Awaiting Client Approval": 90,
  "In Progress": 50,
  Delayed: 35,
  Blocked: 25,
  Upcoming: 0,
};

/**
 * Computes authoritative server-side project progress:
 * 1) Milestone weighted progress (if milestones exist)
 * 2) Task weighted progress (if tasks exist)
 * 3) Manual adjustment (only if project.progressMode === "manual")
 */
export async function recalculateProjectProgress(projectId: string) {
  const project = await Project.findById(projectId);
  if (!project) return null;

  if (
    project.progressMode === "manual" &&
    typeof project.manualProgressAdjustment === "number"
  ) {
    project.calculatedProgress = Math.max(0, Math.min(100, project.manualProgressAdjustment));
    project.progressBasis = project.manualProgressReason
      ? `Authorized adjustment: ${project.manualProgressReason}`
      : "Authorized manager progress update";
    project.lastProgressUpdate = new Date();
    await project.save();
    return project;
  }

  const [milestones, tasks] = await Promise.all([
    Milestone.find({ projectId }).lean(),
    Task.find({ projectId }).lean(),
  ]);

  let progress = 0;
  let basis = "Project initialized (no milestones/tasks yet)";

  if (
    (project.progressMode === "milestone_weighted" || tasks.length === 0) &&
    milestones.length > 0
  ) {
    let totalWeight = 0;
    let earnedWeight = 0;
    for (const m of milestones) {
      const w = m.weight || 1;
      totalWeight += w;
      earnedWeight += w * ((MILESTONE_STATUS_PROGRESS[m.status] ?? 0) / 100);
    }
    progress = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
    const doneCount = milestones.filter((m) => ["Completed", "Approved"].includes(m.status)).length;
    basis = `Weighted milestones (${doneCount}/${milestones.length} completed)`;
  } else if (tasks.length > 0) {
    const sum = tasks.reduce((acc, t) => {
      if (t.status === "Completed") return acc + 100;
      if (t.status === "Under Review") return acc + 85;
      return acc + (typeof t.progress === "number" ? t.progress : 0);
    }, 0);
    progress = Math.round(sum / tasks.length);
    const doneTasks = tasks.filter((t) => t.status === "Completed").length;
    basis = `Completed tasks (${doneTasks}/${tasks.length} completed)`;
  }

  project.calculatedProgress = Math.max(0, Math.min(100, progress));
  project.progressBasis = basis;
  project.lastProgressUpdate = new Date();
  await project.save();
  revalidateTag("public-data", "max");
  revalidatePath("/", "layout");
  return project;
}

export async function recordProjectActivity(params: {
  projectId: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  eventType: string;
  title: string;
  summary: string;
  status?: string;
  attachment?: string;
  visibility?: "internal" | "team_only" | "admin_only" | "client_visible";
}) {
  return ProjectActivity.create({
    ...params,
    visibility: params.visibility || "internal",
  });
}

export async function sendPortalNotification(params: {
  recipientType: "admin" | "client" | "team";
  recipientId?: string;
  type: any;
  title: string;
  message: string;
  link?: string;
  entityType?: string;
  entityId?: string;
}) {
  return Notification.create({
    ...params,
    channel: "portal",
    isRead: false,
  }).catch(() => null);
}
