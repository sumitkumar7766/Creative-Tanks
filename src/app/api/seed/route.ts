import { NextRequest, NextResponse } from "next/server";
import { runDatabaseSeed } from "@/lib/db-seed";

export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const reset = url.searchParams.get("reset") === "true";
    const result = await runDatabaseSeed(reset);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  return POST(req);
}
