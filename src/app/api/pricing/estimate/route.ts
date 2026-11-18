import { NextRequest, NextResponse } from "next/server";
import { calculateProjectEstimate } from "@/lib/pricing-calculator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const estimate = calculateProjectEstimate(body);
    return NextResponse.json({ success: true, data: estimate });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to calculate estimate" },
      { status: 400 }
    );
  }
}
