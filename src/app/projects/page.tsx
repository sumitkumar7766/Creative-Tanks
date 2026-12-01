import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import ProjectsCatalogClient from "@/components/public/ProjectsCatalogClient";
import { getPublicProjects, getWebsiteSettings } from "@/lib/data-provider";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Projects & Portfolio | Creative Tanks",
  description:
    "Explore real-world client platforms, proprietary products, and hackathon-winning software built by Creative Tanks.",
};

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([getPublicProjects(), getWebsiteSettings()]);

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

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="page_view" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="max-w-3xl mb-10 sm:mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5 mb-2">
            <span className="text-[#FF6B35] font-black">//</span> Case Studies & Showcase
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Real-World Solutions. Real Impact.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 sm:mt-3 leading-relaxed">
            From rural commerce marketplaces and IoT CleanTech platforms to spatial 3D WebGL land
            registries, discover how we turn complex technical challenges into scalable products.
          </p>
        </div>

        <ProjectsCatalogClient projects={projects} />
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
