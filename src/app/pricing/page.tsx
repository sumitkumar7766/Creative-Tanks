import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import PricingViewClient from "@/components/public/PricingViewClient";
import {
  getPublicPackages,
  getPublicComparisonFeatures,
  getWebsiteSettings,
} from "@/lib/data-provider";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pricing & Package Comparison | Creative Tanks",
  description:
    "Transparent pricing for websites starting at ₹1,399, business platforms at ₹4,999, and full-stack web applications at ₹9,999.",
};

export default async function PricingPage() {
  const [packages, comparisonFeatures, settings] = await Promise.all([
    getPublicPackages(),
    getPublicComparisonFeatures(),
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
      <AnalyticsTracker eventType="pricing_view" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-8 sm:mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center justify-center gap-1.5">
            <span className="text-[#FF6B35] font-black">//</span> Transparent Packages
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Predictable Pricing. Exceptional Value.
          </h1>
          <p className="text-xs sm:text-base text-slate-300 max-w-xl mx-auto">
            No hidden costs or bloated agency overhead. Choose a standard plan or tailor your scope
            with our custom project builder.
          </p>
        </div>

        <PricingViewClient packages={packages} comparisonFeatures={comparisonFeatures} />
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
