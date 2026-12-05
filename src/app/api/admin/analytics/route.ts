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
      projectFacet,
      publishedAchievements,
      enquiryFacet,
      convertedClients,
      analyticsFacet,
      recentActivity,
    ] = await Promise.all([
      Project.aggregate([
        {
          $facet: {
            total: [{ $count: "c" }],
            live: [{ $match: { status: "live" } }, { $count: "c" }],
            byCategory: [{ $group: { _id: "$category", count: { $sum: 1 } } }],
            recent: [
              { $sort: { updatedAt: -1 } },
              { $limit: 5 },
              { $project: { title: 1, slug: 1, coverImage: 1, projectType: 1, status: 1, updatedAt: 1 } },
            ],
          },
        },
      ]),
      Achievement.countDocuments({ isPublished: true }),
      Enquiry.aggregate([
        { $match: { archived: { $ne: true } } },
        {
          $facet: {
            total: [{ $count: "c" }],
            newCount: [{ $match: { status: "new" } }, { $count: "c" }],
            byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
            bySource: [{ $group: { _id: "$source", count: { $sum: 1 } } }],
            timeline: [
              { $match: { createdAt: { $gte: since } } },
              {
                $group: {
                  _id: { $dateToString: { format: days > 90 ? "%Y-%m" : "%Y-%m-%d", date: "$createdAt" } },
                  count: { $sum: 1 },
                  value: { $sum: "$estimatedPrice" },
                },
              },
              { $sort: { _id: 1 } },
            ],
            pipelineValue: [
              { $match: { estimatedPrice: { $gt: 0 } } },
              { $group: { _id: null, totalValue: { $sum: "$estimatedPrice" } } },
            ],
            recent: [
              { $sort: { createdAt: -1 } },
              { $limit: 6 },
              { $project: { enquiryId: 1, name: 1, serviceCategory: 1, budget: 1, estimatedPrice: 1, status: 1, createdAt: 1 } },
            ],
          },
        },
      ]),
      Client.countDocuments({ status: { $ne: "archived" } }),
      AnalyticsEvent.aggregate([
        {
          $facet: {
            eventCounts: [
              { $match: { createdAt: { $gte: since } } },
              { $group: { _id: "$eventType", count: { $sum: 1 } } },
            ],
            topViewed: [
              { $match: { eventType: "project_view", entitySlug: { $exists: true, $ne: null } } },
              { $group: { _id: "$entitySlug", views: { $sum: 1 } } },
              { $sort: { views: -1 } },
              { $limit: 5 },
            ],
          },
        },
      ]),
      ActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    const pf = projectFacet[0] || {};
    const totalProjects = pf.total?.[0]?.c || 0;
    const liveProjects = pf.live?.[0]?.c || 0;
    const projectsByCategory = pf.byCategory || [];
    const recentProjects = pf.recent || [];

    const ef = enquiryFacet[0] || {};
    const totalEnquiries = ef.total?.[0]?.c || 0;
    const newEnquiries = ef.newCount?.[0]?.c || 0;
    const enquiriesByStatus = ef.byStatus || [];
    const enquiriesBySource = ef.bySource || [];
    const enquiriesTimeline = ef.timeline || [];
    const totalPipelineValue = ef.pipelineValue?.[0]?.totalValue || 0;
    const recentEnquiries = ef.recent || [];

    const af = analyticsFacet[0] || {};
    const eventCounts = af.eventCounts || [];
    const topViewedProjects = af.topViewed || [];

    const eventsMap: Record<string, number> = {};
    for (const ev of eventCounts) {
      eventsMap[ev._id] = ev.count;
    }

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
