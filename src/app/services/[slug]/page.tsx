import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import { getServiceBySlug, getWebsiteSettings } from "@/lib/data-provider";
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  HelpCircle,
  Laptop,
  ShieldCheck,
} from "lucide-react";

interface ServiceDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ServiceDetailsPage({ params }: ServiceDetailsPageProps) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([getServiceBySlug(slug), getWebsiteSettings()]);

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

  if (!service) {
    notFound();
  }

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="service_view" entitySlug={slug} />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10 sm:space-y-12">
        {/* Header */}
        <div className="space-y-4">
          <span className="px-3 py-1 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/40 text-[#FF6B35] text-xs font-bold uppercase tracking-wider">
            {service.category}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {service.title}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-3xl">
            {service.fullDescription || service.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300">
            <div>
              <span className="text-slate-400">Starting Price:</span>{" "}
              <strong className="text-base sm:text-lg text-[#FF6B35] font-black">
                ₹{service.startingPrice?.toLocaleString("en-IN")}
              </strong>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#FF6B35]" />
              <span>Est. Delivery: {service.deliveryTimeline}</span>
            </div>
          </div>
        </div>

        {/* Key Benefits & Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF6B35]" />
              Key Business Benefits
            </h2>
            <div className="space-y-3">
              {service.keyBenefits?.map((b: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#FF6B35]" />
              Included Technical Features
            </h2>
            <div className="space-y-3">
              {service.features?.map((f: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Technologies Deployed */}
        {service.technologies && service.technologies.length > 0 && (
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/80 border border-white/10 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Technology Stack
            </h2>
            <div className="flex flex-wrap gap-2">
              {service.technologies.map((t: string) => (
                <span
                  key={t}
                  className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-200"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* FAQs */}
        {service.faqs && service.faqs.length > 0 && (
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-6">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#FF6B35]" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-4 divide-y divide-white/10">
              {service.faqs.map((faq: any, i: number) => (
                <div key={i} className="pt-4 first:pt-0 space-y-1">
                  <h3 className="text-sm font-bold text-white">{faq.question}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-[#180C07] via-[#12151E] to-[#08090D] border border-[#FF6B35]/40 text-center space-y-4 shadow-xl">
          <h2 className="text-xl sm:text-2xl font-black text-white">Ready to Launch Your Project?</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Configure your requirements online or schedule a free technical discovery consultation.
          </p>
          <Link
            href={`/build-your-project?service=${service.slug}`}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all"
          >
            <span>Configure This Service (3D)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
