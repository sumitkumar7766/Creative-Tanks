import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { sanitizeProjectForClient } from "@/lib/portal-access";

export async function GET(req: NextRequest) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  await connectToDatabase();
  const projects = await Project.find({ clientId: auth.client.id }).sort({ updatedAt: -1 }).lean();
  return NextResponse.json({
    success: true,
    data: projects.map(sanitizeProjectForClient),
  });
}
