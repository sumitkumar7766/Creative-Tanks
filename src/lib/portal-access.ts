import { Types } from "mongoose";
import { NextResponse } from "next/server";
import { Project } from "../models/Project";

export async function assertClientProjectAccess(clientId: string, projectId: string) {
  if (!Types.ObjectId.isValid(projectId)) {
    return {
      errorResponse: NextResponse.json({ success: false, error: "Invalid project ID" }, { status: 400 }),
    };
  }
  const project = await Project.findById(projectId).lean();
  if (!project) {
    return {
      errorResponse: NextResponse.json({ success: false, error: "Project not found" }, { status: 404 }),
    };
  }
  if (project.clientId !== clientId) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Forbidden: you do not have access to this project" },
        { status: 403 }
      ),
    };
  }
  return { project };
}

export async function assertTeamProjectAccess(memberId: string, projectId: string) {
  if (!Types.ObjectId.isValid(projectId)) {
    return {
      errorResponse: NextResponse.json({ success: false, error: "Invalid project ID" }, { status: 400 }),
    };
  }
  const project = await Project.findById(projectId).lean();
  if (!project) {
    return {
      errorResponse: NextResponse.json({ success: false, error: "Project not found" }, { status: 404 }),
    };
  }
  const isAssigned =
    project.projectManagerId === memberId ||
    (Array.isArray(project.teamAssignments) &&
      project.teamAssignments.some((m: any) => m.memberId === memberId));
  if (!isAssigned) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Forbidden: you are not assigned to this project" },
        { status: 403 }
      ),
    };
  }
  return { project };
}

/**
 * Strips all private internal agency/financial data before returning a project to Client Portal.
 */
export function sanitizeProjectForClient(project: any) {
  if (!project) return null;
  const {
    budgetPrivate: _budget,
    manualProgressReason: _reason,
    clientInfo: _ci,
    ...rest
  } = project;
  return {
    ...rest,
    teamAssignments: Array.isArray(project.teamAssignments)
      ? project.teamAssignments
          .filter((m: any) => m.clientVisible !== false)
          .map((m: any) => ({
            memberId: m.memberId,
            memberName: m.memberName,
            avatar: m.avatar,
            role: m.role,
            responsibility: m.responsibility,
          }))
      : [],
  };
}

export function sanitizeProjectForTeam(project: any) {
  if (!project) return null;
  const { budgetPrivate: _budget, clientInfo: _ci, ...rest } = project;
  return rest;
}
