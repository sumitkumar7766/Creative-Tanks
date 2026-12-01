import { NextRequest, NextResponse } from "next/server";
import { requireTeamApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Task } from "@/models/Task";

export async function GET(req: NextRequest) {
  const auth = await requireTeamApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const tasks = await Task.find({ assignedTo: auth.member.id })
    .sort({ dueDate: 1, createdAt: -1 })
    .lean();
  return NextResponse.json({ success: true, data: tasks });
}
