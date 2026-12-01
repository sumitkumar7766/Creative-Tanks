import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Testimonial } from "@/models/Testimonial";

export async function GET(req: NextRequest) {
  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: true, data: [] });
    }

    const { searchParams } = new URL(req.url);
    const projectSlug = searchParams.get("projectSlug");
    const category = searchParams.get("category");
    const industry = searchParams.get("industry");
    const rating = Number(searchParams.get("rating") || 0);

    // Strictly return ONLY approved & published reviews (never pending, rejected, hidden, or internal notes)
    const filter: Record<string, any> = {
      isApproved: true,
      isPublished: true,
      status: "approved",
      visibilityStatus: { $ne: "hidden" },
    };
    if (projectSlug) filter.projectSlug = projectSlug;
    if (category && category !== "all") filter.projectCategory = category;
    if (industry && industry !== "all") filter.industry = industry;
    if (rating >= 1 && rating <= 5) filter.rating = { $gte: rating };

    const items = await Testimonial.find(filter)
      .select(
        "clientName designation organization testimonial rating categoryRatings recommendation displayPermissions avatar organizationLogo projectReference projectSlug projectCategory industry createdAt isFeatured"
      )
      .sort({ isFeatured: -1, createdAt: -1 })
      .lean();

    const sanitized = items.map((r: any) => ({
      ...r,
      clientName: r.displayPermissions?.showName === false ? "Verified Client" : r.clientName,
      organization:
        r.displayPermissions?.showCompany === false ? "Confidential Organization" : r.organization,
      avatar: r.displayPermissions?.showAvatar === false ? "" : r.avatar,
      projectReference:
        r.displayPermissions?.showProject === false ? "Client Project" : r.projectReference,
    }));

    return NextResponse.json({ success: true, data: sanitized });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to load reviews" }, { status: 500 });
  }
}
