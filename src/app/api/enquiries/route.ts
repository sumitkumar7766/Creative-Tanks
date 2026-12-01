import { NextRequest, NextResponse } from "next/server";
import { generateEnquiryId } from "@/lib/utils";
import { calculateDynamicProjectEstimate } from "@/lib/pricing-calculator";
import { saveEnquiryRecord } from "@/lib/data-provider";
import { checkRateLimit, getClientIp, sanitizeInput } from "@/lib/rate-limit";
import { createNotification } from "@/lib/activity";
import { sendEnquiryNotificationEmail } from "@/lib/mailer";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Enquiry } from "@/models/Enquiry";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`enquiry:${ip}`, 8, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many submissions detected. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const rawBody = await req.json();
    const body = sanitizeInput(rawBody);

    const {
      name,
      email,
      phone,
      whatsapp,
      company,
      referenceUrl,
      serviceCategory,
      selectedPackage,
      description,
      additionalRequirements,
      selectedFeatures,
      integrations,
      budget,
      timeline,
      source,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Name, email, and phone number are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();

    // Prevent accidental duplicate submission within 60 seconds
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const recentDuplicate = await Enquiry.findOne({
        email: cleanEmail,
        serviceCategory: serviceCategory || "Website Development",
        createdAt: { $gte: new Date(Date.now() - 60 * 1000) },
      }).lean();

      if (recentDuplicate) {
        return NextResponse.json({
          success: true,
          message: "Your enquiry was already received!",
          enquiryId: recentDuplicate.enquiryId,
          estimatedPrice: recentDuplicate.estimatedPrice,
          data: recentDuplicate,
          duplicatePrevented: true,
        });
      }
    }

    // Authoritative server-side price recalculation
    const calculation = await calculateDynamicProjectEstimate({
      serviceCategory: serviceCategory || "website",
      selectedPackage: selectedPackage || "starter",
      selectedFeatures: Array.isArray(selectedFeatures) ? selectedFeatures : [],
      integrations: Array.isArray(integrations) ? integrations : [],
      timeline: timeline || "1-month",
    });

    const enquiryId = generateEnquiryId();

    const enquiryData = {
      enquiryId,
      name: String(name).trim(),
      email: cleanEmail,
      phone: String(phone).trim(),
      whatsapp: String(whatsapp || phone).trim(),
      company: company ? String(company).trim() : "",
      referenceUrl: referenceUrl ? String(referenceUrl).trim() : "",
      serviceCategory: serviceCategory || "Website Development",
      selectedPackage: selectedPackage || "Starter",
      description: description
        ? String(description).trim()
        : "Requirement submitted via online platform.",
      additionalRequirements: additionalRequirements ? String(additionalRequirements).trim() : "",
      selectedFeatures: Array.isArray(selectedFeatures) ? selectedFeatures : [],
      integrations: Array.isArray(integrations) ? integrations : [],
      budget: budget || "Not decided",
      timeline: timeline || "Within 1 month",
      estimatedPrice: calculation.estimatedPrice,
      pricingBreakdown: {
        basePrice: calculation.basePrice,
        featuresTotal: calculation.featuresTotal,
        integrationsTotal: calculation.integrationsTotal,
        timelineMultiplier: calculation.timelineMultiplier,
        discount: calculation.discount,
        tax: calculation.tax,
      },
      customQuoteRequired: calculation.isCustomQuote,
      priority: timeline === "urgent" ? "high" : "medium",
      source: source || "builder",
      status: "new",
      internalNotes: [],
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || "",
      createdAt: new Date(),
    };

    const savedRecord = await saveEnquiryRecord(enquiryData);

    await createNotification({
      type: "new_enquiry",
      title: `New Enquiry: ${enquiryData.name}`,
      message: `${enquiryData.serviceCategory} (${enquiryData.selectedPackage}) — Est. ₹${calculation.estimatedPrice.toLocaleString("en-IN")}`,
      link: `/admin/enquiries/${savedRecord._id}`,
      entityType: "enquiry",
      entityId: savedRecord._id?.toString(),
    });

    sendEnquiryNotificationEmail({
      enquiryId,
      name: enquiryData.name,
      email: enquiryData.email,
      phone: enquiryData.phone,
      company: enquiryData.company,
      serviceCategory: enquiryData.serviceCategory,
      selectedPackage: enquiryData.selectedPackage,
      estimatedPrice: calculation.estimatedPrice,
      description: enquiryData.description,
      source: enquiryData.source,
    }).catch((err) => console.warn("Enquiry email notification skipped/failed:", err?.message || err));

    if (db && isDbConnected()) {
      await AnalyticsEvent.create({
        eventType: "enquiry_submit",
        path: "/build-your-project",
        metadata: {
          serviceCategory: enquiryData.serviceCategory,
          selectedPackage: enquiryData.selectedPackage,
          source: enquiryData.source,
        },
        ip,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: "Enquiry submitted successfully!",
      enquiryId,
      estimatedPrice: calculation.estimatedPrice,
      data: savedRecord,
    });
  } catch (error: any) {
    console.error("Enquiry API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit enquiry" },
      { status: 500 }
    );
  }
}
