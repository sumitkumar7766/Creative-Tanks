import React from "react";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import ContactClient from "@/components/public/ContactClient";
import { getWebsiteSettings } from "@/lib/data-provider";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us | Creative Tanks",
  description:
    "Reach Creative Tanks directly via email, WhatsApp, or project enquiry form for bespoke software engineering and consulting.",
};

export default async function ContactPage() {
  const settings = await getWebsiteSettings();

  if (settings?.maintenanceMode?.enabled) {
    return (
      <MaintenanceScreen
        title={settings.maintenanceMode.title}
        message={settings.maintenanceMode.message}
        email={settings.email}
        whatsappNumber={settings.whatsappNumber}
      />
    );
  }

  return <ContactClient settings={settings} />;
}
