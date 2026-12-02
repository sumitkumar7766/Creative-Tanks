import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  LazyTrophyScene3D,
  LazyBackgroundCanvas3D,
} from "@/components/3d/Lazy3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import AchievementsCatalogClient from "@/components/public/AchievementsCatalogClient";
import {
  getPublicAchievements,
  getPublicTeamMembers,
  getWebsiteSettings,
} from "@/lib/data-provider";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hackathon Achievements & Awards | Creative Tanks",
  description:
    "National hackathon championships, grand finalist titles, and recognized technical innovation by the Creative Tanks engineering team.",
};

export default async function AchievementsPage() {
  const [achievements, teamMembers, settings] = await Promise.all([
    getPublicAchievements(),
    getPublicTeamMembers(),
    getWebsiteSettings(),
  ]);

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
      <LazyBackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 sm:mb-16">
          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
              <span className="text-[#FF6B35] font-black">//</span> Hackathon
              Victories & Recognitions
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Proven Innovation Under Real-World Pressure.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              We compete at the highest tier of national technology
              hackathons—engineering working hardware and software solutions in
              48-hour sprints and taking top honors against hundreds of elite
              engineering teams.
            </p>
          </div>

          <div className="lg:col-span-4 flex items-center justify-center">
            <div className="relative w-full max-w-[280px]">
              <LazyTrophyScene3D />
            </div>
          </div>
        </div>

        <AchievementsCatalogClient
          achievements={achievements}
          teamMembers={teamMembers}
        />
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
