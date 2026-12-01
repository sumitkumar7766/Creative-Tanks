import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { Client } from "@/models/Client";
import { clientSchema } from "@/lib/validations/admin";
import {
  handleAdminGetById,
  handleAdminUpdateById,
  handleAdminDeleteById,
} from "@/lib/admin-crud";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { sanitizeInput, getClientIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

const opts = {
  model: Client,
  entityType: "client",
  partialSchema: clientSchema.partial(),
};

export async function GET(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleAdminGetById(req, id, opts);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid client ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }
    const raw = sanitizeInput(await req.json());

    // Support adding a communication note cleanly
    if (raw.addCommunicationNote) {
      const updated = await Client.findByIdAndUpdate(
        id,
        {
          $push: {
            communicationNotes: {
              note: String(raw.addCommunicationNote),
              author: auth.user.name,
              createdAt: new Date(),
            },
          },
        },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json({ success: false, error: "Client not found" }, { status: 404 });
      }
      await logActivity({
        user: auth.user,
        action: "client_note_added",
        entityType: "client",
        entityId: id,
        details: `Added communication note to client ${updated.name}`,
        ip: getClientIp(req),
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return handleAdminUpdateById(req, id, opts, "edit");
  } catch {
    return NextResponse.json({ success: false, error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return handleAdminDeleteById(req, id, opts, "delete");
}
