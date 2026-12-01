import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { Project } from "@/models/Project";
import { Achievement } from "@/models/Achievement";
import { Client } from "@/models/Client";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { ActivityLog } from "@/models/ActivityLog";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "30d";
    const now = new Date();
    let days = 30;
    if (range === "today") days = 1;
    else if (range === "7d") days = 7;
    else if (range === "90d") days = 90;
    else if (range === "12m") days = 365;

    const since = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const [
      totalProjects,
      liveProjects,
      publishedAchievements,
      totalEnquiries,
      newEnquiries,
      convertedClients,
      enquiriesByStatus,
      enquiriesBySource,
      projectsByCategory,
      enquiriesTimeline,
      eventCounts,
      topViewedProjects,
      recentEnquiries,
      recentProjects,
      recentActivity,
      pipelineAgg,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: "live" }),
      Achievement.countDocuments({ isPublished: true }),
      Enquiry.countDocuments({ archived: { $ne: true } }),
      Enquiry.countDocuments({ status: "new", archived: { $ne: true } }),
      Client.countDocuments({ status: { $ne: "archived" } }),
      Enquiry.aggregate([
        { $match: { archived: { $ne: true } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Enquiry.aggregate([
        { $match: { archived: { $ne: true } } },
        { $group: { _id: "$source", count: { $sum: 1 } } },
      ]),
      Project.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: since }, archived: { $ne: true } } },
        {
          $group: {
            _id: { $dateToString: { format: days > 90 ? "%Y-%m" : "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
            value: { $sum: "$estimatedPrice" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: "$eventType", count: { $sum: 1 } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { eventType: "project_view", entitySlug: { $exists: true, $ne: null } } },
        { $group: { _id: "$entitySlug", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 5 },
      ]),
      Enquiry.find({ archived: { $ne: true } })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("enquiryId name serviceCategory budget estimatedPrice status createdAt")
        .lean(),
      Project.find()
        .sort({ updatedAt: -1 })
        .limit(5)
        .select("title slug coverImage projectType status updatedAt")
        .lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
      Enquiry.aggregate([
        { $match: { archived: { $ne: true }, estimatedPrice: { $gt: 0 } } },
        { $group: { _id: null, totalValue: { $sum: "$estimatedPrice" } } },
      ]),
    ]);

    const eventsMap: Record<string, number> = {};
    for (const ev of eventCounts) {
      eventsMap[ev._id] = ev.count;
    }

    const totalPipelineValue = pipelineAgg[0]?.totalValue || 0;

    return NextResponse.json({
      success: true,
      data: {
        range,
        kpis: {
          totalProjects,
          liveProjects,
          publishedAchievements,
          totalEnquiries,
          newEnquiries,
          convertedClients,
          totalPipelineValue,
        },
        charts: {
          enquiriesTimeline,
          enquiriesByStatus,
          enquiriesBySource,
          projectsByCategory,
        },
        analytics: {
          pageViews: eventsMap["page_view"] || 0,
          projectViews: eventsMap["project_view"] || 0,
          serviceViews: eventsMap["service_view"] || 0,
          pricingViews: eventsMap["pricing_view"] || 0,
          builderStarts: eventsMap["builder_start"] || 0,
          builderCompletes: eventsMap["builder_complete"] || 0,
          whatsappClicks: eventsMap["whatsapp_click"] || 0,
          enquirySubmits: eventsMap["enquiry_submit"] || totalEnquiries,
          topViewedProjects,
        },
        recent: {
          enquiries: recentEnquiries,
          projects: recentProjects,
          activity: recentActivity,
        },
      },
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return NextResponse.json({ success: false, error: "Failed to load analytics" }, { status: 500 });
  }
}
