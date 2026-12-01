export interface WhatsAppMessageParams {
  enquiryId?: string;
  name?: string;
  serviceCategory?: string;
  selectedPackage?: string;
  estimatedPrice?: number;
  budget?: string;
  timeline?: string;
  customMessage?: string;
}

export function generateWhatsAppLink(
  phoneNumber: string = "916204414757",
  params: WhatsAppMessageParams = {}
): string {
  // Clean phone number (strip spaces, +, -, etc.)
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, "");

  let text = `👋 Hello Creative Tanks Team,\n\n`;

  if (params.customMessage) {
    text += `${params.customMessage}\n\n`;
  } else if (params.enquiryId) {
    text += `I have submitted an enquiry on your platform!\n`;
    text += `📌 *Enquiry ID:* ${params.enquiryId}\n`;
    if (params.name) text += `👤 *Name:* ${params.name}\n`;
    if (params.serviceCategory) text += `🚀 *Service:* ${params.serviceCategory}\n`;
    if (params.selectedPackage) text += `📦 *Package:* ${params.selectedPackage}\n`;
    if (params.estimatedPrice) text += `💰 *Estimated Price:* ₹${params.estimatedPrice.toLocaleString("en-IN")}\n`;
    if (params.budget) text += `📊 *Budget:* ${params.budget}\n`;
    if (params.timeline) text += `⏱️ *Timeline:* ${params.timeline}\n`;
    text += `\nI would love to discuss next steps and get started!`;
  } else {
    text += `I'm interested in discussing a digital project with Creative Tanks. Could we schedule a quick consultation?\n`;
    if (params.serviceCategory) text += `Service: ${params.serviceCategory}\n`;
  }

  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}
