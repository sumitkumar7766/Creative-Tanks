import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { canAccessSection } from "@/lib/permissions";
import { escapeRegex } from "@/lib/rate-limit";
import { Project } from "@/models/Project";
import { Achievement } from "@/models/Achievement";
import { Service } from "@/models/Service";
import { Enquiry } from "@/models/Enquiry";
import { Client } from "@/models/Client";
import { Testimonial } from "@/models/Testimonial";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return NextResponse.json({ success: true, data: {} });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const rx = new RegExp(escapeRegex(q), "i");
    const role = auth.user.role;
    const results: Record<string, any[]> = {};

    const tasks: Promise<void>[] = [];

    if (canAccessSection(role, "projects")) {
      tasks.push(
        Project.find({ $or: [{ title: rx }, { industry: rx }, { slug: rx }] })
          .select("title slug status industry")
          .limit(5)
          .lean()
          .then((items) => {
            results.projects = items.map((i: any) => ({
              id: i._id.toString(),
              title: i.title,
              subtitle: `${i.industry} • ${i.status}`,
              href: `/admin/projects/${i._id}/edit`,
            }));
          })
      );
    }

    if (canAccessSection(role, "achievements")) {
      tasks.push(
        Achievement.find({ $or: [{ title: rx }, { eventName: rx }, { organizer: rx }] })
          .select("title eventName year position")
          .limit(5)
          .lean()
          .then((items) => {
            results.achievements = items.map((i: any) => ({
              id: i._id.toString(),
              title: i.title,
              subtitle: `${i.position} (${i.year})`,
              href: `/admin/achievements/${i._id}/edit`,
            }));
          })
      );
    }

    if (canAccessSection(role, "services")) {
      tasks.push(
        Service.find({ $or: [{ title: rx }, { category: rx }] })
          .select("title category startingPrice")
          .limit(5)
          .lean()
          .then((items) => {
            results.services = items.map((i: any) => ({
              id: i._id.toString(),
              title: i.title,
              subtitle: `${i.category} • ₹${i.startingPrice}`,
              href: `/admin/services/${i._id}/edit`,
            }));
          })
      );
    }

    if (canAccessSection(role, "enquiries")) {
      tasks.push(
        Enquiry.find({
          $or: [{ enquiryId: rx }, { name: rx }, { email: rx }, { serviceCategory: rx }],
        })
          .select("enquiryId name serviceCategory status")
          .limit(5)
          .lean()
          .then((items) => {
            results.enquiries = items.map((i: any) => ({
              id: i._id.toString(),
              title: `${i.enquiryId} — ${i.name}`,
              subtitle: `${i.serviceCategory} • ${i.status}`,
              href: `/admin/enquiries/${i._id}`,
            }));
          })
      );
    }

    if (canAccessSection(role, "clients")) {
      tasks.push(
        Client.find({ $or: [{ name: rx }, { company: rx }, { email: rx }] })
          .select("name company status")
          .limit(5)
          .lean()
          .then((items) => {
            results.clients = items.map((i: any) => ({
              id: i._id.toString(),
              title: i.name,
              subtitle: `${i.company} • ${i.status}`,
              href: `/admin/clients/${i._id}`,
            }));
          })
      );
    }

    if (canAccessSection(role, "testimonials")) {
      tasks.push(
        Testimonial.find({ $or: [{ clientName: rx }, { organization: rx }] })
          .select("clientName organization status")
          .limit(5)
          .lean()
          .then((items) => {
            results.testimonials = items.map((i: any) => ({
              id: i._id.toString(),
              title: i.clientName,
              subtitle: `${i.organization} • ${i.status}`,
              href: `/admin/testimonials`,
            }));
          })
      );
    }

    await Promise.all(tasks);
    return NextResponse.json({ success: true, data: results });
  } catch {
    return NextResponse.json({ success: false, error: "Search failed" }, { status: 500 });
  }
}
