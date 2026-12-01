import { NextRequest, NextResponse } from "next/server";
import { requireClientApi } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { assertClientProjectAccess } from "@/lib/portal-access";
import { Testimonial } from "@/models/Testimonial";
import { recordProjectActivity, sendPortalNotification } from "@/lib/project-progress";
import { sanitizeInput } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  const auth = await requireClientApi(req);
  if ("errorResponse" in auth) return auth.errorResponse;

  const { projectId } = await context.params;
  await connectToDatabase();

  const access = await assertClientProjectAccess(auth.client.id, projectId);
  if ("errorResponse" in access) return access.errorResponse;

  const proj = access.project;
  const eligible =
    proj.reviewEligible ||
    ["Delivered — Awaiting Client Review", "Completed", "Final Delivery"].includes(
      proj.agencyStatus
    ) ||
    proj.status === "delivered";

  if (!eligible) {
    return NextResponse.json(
      { success: false, error: "Project is not yet marked eligible for review" },
      { status: 400 }
    );
  }

  const existing = await Testimonial.findOne({ projectId, clientId: auth.client.id }).lean();
  if (existing) {
    return NextResponse.json(
      { success: false, error: "You have already submitted a review for this project." },
      { status: 409 }
    );
  }

  const body = sanitizeInput(await req.json());
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const written = String(body.testimonial || "").trim();
  if (written.length < 10) {
    return NextResponse.json(
      { success: false, error: "Please write at least 10 characters in your review." },
      { status: 400 }
    );
  }

  const created = await Testimonial.create({
    clientName: auth.client.name,
    designation: String(body.designation || "Client"),
    organization: auth.client.company || "Verified Client",
    testimonial: written,
    rating,
    categoryRatings: body.categoryRatings || {},
    recommendation: body.recommendation || "Yes",
    displayPermissions: body.displayPermissions || {
      showName: true,
      showCompany: true,
      showAvatar: true,
      showProject: true,
    },
    avatar: auth.client.avatar || "",
    projectReference: proj.title,
    projectId,
    projectSlug: proj.slug,
    projectCategory: proj.category,
    industry: proj.industry,
    clientId: auth.client.id,
    status: "pending",
    visibilityStatus: "pending",
    isApproved: false,
    isPublished: false,
    isFeatured: false,
    originalSubmission: {
      testimonial: written,
      rating,
      submittedAt: new Date(),
    },
    moderationHistory: [
      {
        action: "submitted_by_client",
        actor: auth.client.name,
        note: "Submitted via Client Portal",
        createdAt: new Date(),
      },
    ],
  });

  await recordProjectActivity({
    projectId,
    actorId: auth.client.id,
    actorName: auth.client.name,
    actorRole: "client",
    eventType: "review_submitted",
    title: `Client Review Submitted (${rating}★)`,
    summary: `Pending admin moderation`,
    visibility: "client_visible",
  });

  await sendPortalNotification({
    recipientType: "admin",
    type: "testimonial_pending",
    title: `New Client Review Pending Approval: ${proj.title}`,
    message: `${auth.client.name} rated ${rating}★`,
    link: "/admin/reviews",
    entityType: "review",
    entityId: created._id.toString(),
  });

  return NextResponse.json(
    {
      success: true,
      message: "Review submitted! It is pending admin moderation before public publishing.",
      data: created,
    },
    { status: 201 }
  );
}
