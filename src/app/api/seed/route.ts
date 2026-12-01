import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { runDatabaseSeed } from "@/lib/db-seed";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req, "manage_settings");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const url = new URL(req.url);
    const reset = url.searchParams.get("reset") === "true";
    const result = await runDatabaseSeed(reset);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
