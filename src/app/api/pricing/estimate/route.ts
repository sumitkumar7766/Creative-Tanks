import { NextRequest, NextResponse } from "next/server";
import { calculateDynamicProjectEstimate } from "@/lib/pricing-calculator";
import { getPublicPackages, getActivePricingRules, getWebsiteSettings } from "@/lib/data-provider";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const estimate = await calculateDynamicProjectEstimate(body);
    return NextResponse.json({ success: true, data: estimate });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to calculate estimate" },
      { status: 400 }
    );
  }
}

export async function GET() {
  try {
    const [packages, rules, settings] = await Promise.all([
      getPublicPackages(),
      getActivePricingRules(),
      getWebsiteSettings(),
    ]);
    return NextResponse.json({
      success: true,
      data: {
        packages,
        rules,
        maintenanceMode: settings?.maintenanceMode || { enabled: false },
        whatsappNumber: settings?.whatsappNumber || "916204414757",
        email: settings?.email || "creativetanksteam@gmail.com",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
