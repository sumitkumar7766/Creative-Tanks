import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card3D from "@/components/3d/Card3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { getPublicPackages } from "@/lib/data-provider";
import { CheckCircle2, X, ArrowRight, Sparkles, HelpCircle, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Pricing & Package Comparison | Creative Tanks",
  description:
    "Transparent pricing for websites starting at ₹1,399, business platforms at ₹4,999, and full-stack web applications at ₹9,999.",
};

export default async function PricingPage() {
  const packages = await getPublicPackages();

  const comparisonFeatures = [
    { name: "Responsive Mobile-First UI", starter: true, pro: true, business: true, enterprise: true },
    { name: "Pages / Screens Included", starter: "1-5 Pages", pro: "Up to 10 Pages", business: "10-25 Pages", enterprise: "Unlimited" },
    { name: "Fast Load Time Optimization", starter: true, pro: true, business: true, enterprise: true },
    { name: "Contact Form with Email/WhatsApp", starter: true, pro: true, business: true, enterprise: true },
    { name: "On-Page SEO & Social Meta Tags", starter: false, pro: true, business: true, enterprise: true },
    { name: "Interactive 3D / Framer Animations", starter: false, pro: true, business: true, enterprise: true },
    { name: "Admin Dashboard / CMS", starter: false, pro: "Basic", business: true, enterprise: true },
    { name: "Database (MongoDB / PostgreSQL)", starter: false, pro: false, business: true, enterprise: true },
    { name: "User Authentication & Roles", starter: false, pro: false, business: true, enterprise: true },
    { name: "Payment Gateway (Razorpay/Stripe)", starter: false, pro: false, business: true, enterprise: true },
    { name: "Custom API & Webhook Endpoints", starter: false, pro: false, business: true, enterprise: true },
    { name: "Google Analytics & Lead Tracking", starter: false, pro: true, business: true, enterprise: true },
    { name: "Hosting Deployment Assistance", starter: true, pro: true, business: true, enterprise: true },
    { name: "Revisions Allowed", starter: "3 Rounds", pro: "Unlimited", business: "Unlimited", enterprise: "Agile Continuous" },
    { name: "Free Dedicated Support", starter: "15 Days", pro: "30 Days", business: "60 Days", enterprise: "6 Months SLA" },
    { name: "Delivery Timeline", starter: "3-5 Days", pro: "7-10 Days", business: "14-21 Days", enterprise: "Custom Scope" },
  ];

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center justify-center gap-1.5">
            <span className="text-[#FF6B35] font-black">//</span> Transparent Packages
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Predictable Pricing. Exceptional Value.
          </h1>
          <p className="text-base text-slate-300">
            No hidden costs or bloated agency overhead. Choose a standard plan or tailor your scope
            with our custom project builder.
          </p>
        </div>

        {/* 4 Package Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {packages.map((pkg) => (
            <Card3D key={pkg.slug} depth={15}>
              <div
                className={`h-full rounded-3xl p-8 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
                  pkg.isFeatured
                    ? "bg-gradient-to-b from-[#180C07] via-[#12151E] to-[#0E1015] border-2 border-[#FF6B35] shadow-[0_0_35px_rgba(255,107,53,0.3)]"
                    : "bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/40"
                }`}
              >
                <div className="space-y-4">
                  {pkg.isFeatured && (
                    <span className="inline-block px-3 py-1 rounded-full bg-[#FF6B35] text-white text-[10px] font-black uppercase tracking-wider">
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h2 className="text-xl font-black text-white">{pkg.name}</h2>
                    <p className="text-xs text-slate-400 mt-1">{pkg.tagline}</p>
                  </div>

                  <div>
                    <div className="text-3xl sm:text-4xl font-black text-[#FF6B35]">
                      {pkg.price > 0 ? `₹${pkg.price.toLocaleString("en-IN")}` : "Custom"}
                    </div>
                    {pkg.discountPrice && (
                      <div className="text-xs text-slate-500 line-through">
                        ₹{pkg.discountPrice.toLocaleString("en-IN")}
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{pkg.description}</p>

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    {pkg.features?.map((f: string, i: number) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <a
                  href={`/build-your-project?pkg=${pkg.slug}`}
                  className={`w-full py-3 rounded-full text-center text-xs font-bold tracking-wider uppercase transition-all duration-300 ${
                    pkg.isFeatured
                      ? "bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white shadow-lg shadow-[#FF6B35]/40 hover:scale-105"
                      : "bg-white/5 hover:bg-[#FF6B35] text-slate-200 hover:text-white border border-white/10 hover:border-transparent"
                  }`}
                >
                  Choose {pkg.name}
                </a>
              </div>
            </Card3D>
          ))}
        </div>

        {/* ============================================================ */}
        {/* COMPREHENSIVE FEATURE COMPARISON MATRIX                       */}
        {/* ============================================================ */}
        <div className="rounded-3xl bg-[#0E1015]/90 border border-white/10 p-6 sm:p-10 shadow-2xl overflow-x-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white">Full Feature Comparison</h2>
            <p className="text-xs text-slate-400 mt-1">
              Compare architectural specifications and deliverables side-by-side.
            </p>
          </div>

          <table className="w-full min-w-[700px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-4 font-bold">Feature / Capability</th>
                <th className="py-4 font-bold text-center">Starter</th>
                <th className="py-4 font-bold text-center text-[#FF6B35]">Professional</th>
                <th className="py-4 font-bold text-center">Business</th>
                <th className="py-4 font-bold text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {comparisonFeatures.map((row, idx) => {
                const renderCell = (val: any) => {
                  if (typeof val === "boolean") {
                    return val ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                    ) : (
                      <X className="w-4 h-4 text-slate-600 mx-auto" />
                    );
                  }
                  return <span className="font-medium text-white">{val}</span>;
                };

                return (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 pr-4 text-slate-200 font-medium">{row.name}</td>
                    <td className="py-3.5 text-center">{renderCell(row.starter)}</td>
                    <td className="py-3.5 text-center bg-[#FF6B35]/5">{renderCell(row.pro)}</td>
                    <td className="py-3.5 text-center">{renderCell(row.business)}</td>
                    <td className="py-3.5 text-center">{renderCell(row.enterprise)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
