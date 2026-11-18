import { NextRequest, NextResponse } from "next/server";
import { generateEnquiryId } from "@/lib/utils";
import { calculateProjectEstimate } from "@/lib/pricing-calculator";
import { saveEnquiryRecord } from "@/lib/data-provider";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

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

    // Server-side recalculation of price
    const calculation = calculateProjectEstimate({
      serviceCategory: serviceCategory || "website",
      selectedPackage: selectedPackage || "starter",
      selectedFeatures: selectedFeatures || [],
      integrations: integrations || [],
      timeline: timeline || "1-month",
    });

    const enquiryId = generateEnquiryId();

    const enquiryData = {
      enquiryId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      whatsapp: (whatsapp || phone).trim(),
      company: company?.trim() || "",
      referenceUrl: referenceUrl?.trim() || "",
      serviceCategory: serviceCategory || "Website Development",
      selectedPackage: selectedPackage || "Starter",
      description: description?.trim() || "Requirement submitted via online platform.",
      selectedFeatures: selectedFeatures || [],
      integrations: integrations || [],
      budget: budget || "Not decided",
      timeline: timeline || "Within 1 month",
      estimatedPrice: calculation.estimatedPrice,
      source: source || "builder",
      status: "new",
      internalNotes: [],
      createdAt: new Date(),
    };

    const savedRecord = await saveEnquiryRecord(enquiryData);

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
      { success: false, error: error.message || "Failed to submit enquiry" },
      { status: 500 }
    );
  }
}
