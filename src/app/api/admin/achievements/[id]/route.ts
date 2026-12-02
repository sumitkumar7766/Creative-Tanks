import { NextRequest } from "next/server";
import { Achievement } from "@/models/Achievement";
import { achievementSchema } from "@/lib/validations/admin";
import {
  handleAdminGetById,
  handleAdminUpdateById,
  handleAdminDeleteById,
} from "@/lib/admin-crud";
import { sendPortalNotification } from "@/lib/project-progress";

const opts = {
  model: Achievement,
  entityType: "achievement",
  partialSchema: achievementSchema.partial(),
};

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminGetById(req, id, opts);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const res = await handleAdminUpdateById(req, id, opts, "edit");
  if (res.ok) {
    try {
      const cloned = res.clone();
      const json = await cloned.json();
      const doc = json?.data;
      if (doc?.memberId && ["verified", "rejected", "public"].includes(doc.verificationStatus)) {
        await sendPortalNotification({
          recipientType: "team",
          recipientId: doc.memberId,
          type: "hackathon_update",
          title: `Achievement ${doc.verificationStatus}: ${doc.title}`,
          message:
            doc.verificationStatus === "rejected"
              ? doc.rejectionReason || "Please review and resubmit."
              : "You can now generate a verified Shareable Achievement Card!",
          link: "/team/achievements",
          entityType: "achievement",
          entityId: doc._id?.toString(),
        });
      }
    } catch {
      // non-fatal
    }
  }
  return res;
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDeleteById(req, id, opts, "delete");
}
