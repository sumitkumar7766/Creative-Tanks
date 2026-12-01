import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card3D from "@/components/3d/Card3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import { getPublicServices, getWebsiteSettings } from "@/lib/data-provider";
import { Laptop, Smartphone, Cpu, Cloud, PenTool, Grid, ArrowRight, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Services Marketplace | Creative Tanks",
  description:
    "Explore our complete software engineering services: custom website development starting from ₹1,399, mobile apps, AI pipelines, SaaS platforms, and UI/UX design.",
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getPublicServices(), getWebsiteSettings()]);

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

  const serviceIcons: Record<string, React.ReactNode> = {
    "Website Development": <Laptop className="w-7 h-7 sm:w-8 sm:h-8" />,
    "Mobile App Development": <Smartphone className="w-7 h-7 sm:w-8 sm:h-8" />,
    "AI & ML Solutions": <Cpu className="w-7 h-7 sm:w-8 sm:h-8" />,
    "SaaS Development": <Cloud className="w-7 h-7 sm:w-8 sm:h-8" />,
    "UI/UX Design": <PenTool className="w-7 h-7 sm:w-8 sm:h-8" />,
    "Custom Software": <Grid className="w-7 h-7 sm:w-8 sm:h-8" />,
    "Custom Software Development": <Grid className="w-7 h-7 sm:w-8 sm:h-8" />,
  };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="page_view" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="max-w-3xl mb-10 sm:mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5 mb-2">
            <span className="text-[#FF6B35] font-black">//</span> Service Marketplace
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            End-to-End Digital Solutions.
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 sm:mt-3 leading-relaxed">
            From lightning-fast portfolios starting at ₹1,399 to autonomous AI agents and enterprise
            SaaS ecosystems. Select a service to explore packages, architectural capabilities, and
            timelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {services.map((srv) => (
            <Card3D key={srv.slug} depth={15}>
              <div className="h-full rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/50 p-6 sm:p-8 flex flex-col justify-between space-y-6 transition-all duration-300 group shadow-xl">
                <div className="space-y-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    {serviceIcons[srv.title] || <Laptop className="w-7 h-7" />}
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {srv.category}
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold text-white group-hover:text-[#FF6B35] transition-colors mt-0.5">
                      {srv.title}
                    </h2>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {srv.shortDescription}
                  </p>

                  <div className="space-y-2 pt-2">
                    {srv.keyBenefits?.slice(0, 3).map((b: string, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400">Starting at</div>
                    <div className="text-base sm:text-lg font-black text-[#FF6B35]">
                      {srv.priceDisplayLabel ||
                        `₹${srv.startingPrice?.toLocaleString("en-IN") || "1,399"}`}
                    </div>
                  </div>

                  <Link
                    href={`/services/${srv.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-[#FF6B35] text-slate-200 hover:text-white text-xs font-bold transition-all active:scale-95"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Card3D>
          ))}
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
