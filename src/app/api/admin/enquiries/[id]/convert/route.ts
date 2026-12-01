import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { Client } from "@/models/Client";
import { logActivity } from "@/lib/activity";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req, "edit");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { id } = await context.params;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const query = Types.ObjectId.isValid(id) ? { _id: id } : { enquiryId: id };
    const enquiry = await Enquiry.findOne(query);
    if (!enquiry) {
      return NextResponse.json({ success: false, error: "Enquiry not found" }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));
    const clientType = body.clientType || (enquiry.company ? "business" : "individual");

    // Prevent duplicate Client records by checking existing email
    let client = await Client.findOne({ email: enquiry.email.toLowerCase() });
    if (client) {
      if (!client.linkedEnquiries.includes(enquiry.enquiryId)) {
        client.linkedEnquiries.push(enquiry.enquiryId);
        await client.save();
      }
    } else {
      client = await Client.create({
        name: enquiry.name,
        company: enquiry.company || enquiry.name,
        clientType,
        email: enquiry.email.toLowerCase(),
        phone: enquiry.phone,
        whatsapp: enquiry.whatsapp,
        website: enquiry.referenceUrl,
        status: "active",
        linkedProjects: [],
        linkedEnquiries: [enquiry.enquiryId],
        communicationNotes: [
          {
            note: `Converted from enquiry ${enquiry.enquiryId} (${enquiry.serviceCategory})`,
            author: auth.user.name,
            createdAt: new Date(),
          },
        ],
        clientSince: new Date(),
      });
    }

    enquiry.status = "converted";
    enquiry.convertedAt = new Date();
    enquiry.convertedClientId = client._id.toString();
    enquiry.internalNotes.push({
      note: `Marked as Converted and linked to Client #${client._id}`,
      author: auth.user.name,
      createdAt: new Date(),
    });
    await enquiry.save();

    await logActivity({
      user: auth.user,
      action: "enquiry_converted_to_client",
      entityType: "client",
      entityId: client._id.toString(),
      details: `Converted enquiry ${enquiry.enquiryId} (${enquiry.name}) to Client`,
      ip: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      data: { enquiry, client },
      message: "Enquiry converted to Client successfully!",
    });
  } catch (err) {
    console.error("Convert enquiry error:", err);
    return NextResponse.json({ success: false, error: "Conversion failed" }, { status: 500 });
  }
}
