"use client";

import React, { useState } from "react";
import Link from "next/link";
import Card3D from "@/components/3d/Card3D";
import { CheckCircle2, X, ArrowRightLeft } from "lucide-react";

export default function PricingViewClient({
  packages,
  comparisonFeatures,
}: {
  packages: any[];
  comparisonFeatures: any[];
}) {
  const [supportTier, setSupportTier] = useState<"standard" | "extended">("standard");

  const renderValue = (val: string) => {
    if (val === "included" || val === "true") {
      return <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />;
    }
    if (val === "not_included" || val === "false") {
      return <X className="w-4 h-4 text-slate-600 mx-auto" />;
    }
    if (val === "optional") {
      return (
        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
          Add-on
        </span>
      );
    }
    return <span className="font-semibold text-white">{val}</span>;
  };

  return (
    <>
      <div className="pt-2 flex items-center justify-center mb-10">
        <div className="inline-flex items-center p-1 rounded-full bg-white/5 border border-white/10 text-xs">
          <button
            onClick={() => setSupportTier("standard")}
            className={`px-4 py-1.5 rounded-full font-bold transition-all ${
              supportTier === "standard"
                ? "bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Standard Deployment
          </button>
          <button
            onClick={() => setSupportTier("extended")}
            className={`px-4 py-1.5 rounded-full font-bold transition-all flex items-center gap-1.5 ${
              supportTier === "extended"
                ? "bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span>Priority SLA Support</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
              +SLA
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-16 sm:mb-20">
        {packages.map((pkg) => (
          <Card3D key={pkg.slug} depth={15}>
            <div
              className={`h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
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
                    {pkg.priceDisplay
                      ? pkg.priceDisplay
                      : pkg.price > 0
                      ? `₹${pkg.price.toLocaleString("en-IN")}`
                      : "Custom Quote"}
                  </div>
                  {pkg.discountPrice && pkg.discountPrice > pkg.price && (
                    <div className="text-xs text-slate-500 line-through mt-0.5 font-mono">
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

              <Link
                href={`/build-your-project?pkg=${pkg.packageType || pkg.slug}`}
                className={`w-full py-3 rounded-full text-center text-xs font-bold tracking-wider uppercase transition-all duration-300 block active:scale-95 ${
                  pkg.isFeatured
                    ? "bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white shadow-lg shadow-[#FF6B35]/40 hover:scale-105"
                    : "bg-white/5 hover:bg-[#FF6B35] text-slate-200 hover:text-white border border-white/10 hover:border-transparent"
                }`}
              >
                Choose {pkg.name}
              </Link>
            </div>
          </Card3D>
        ))}
      </div>

      <div className="rounded-3xl bg-[#0E1015]/90 border border-white/10 p-5 sm:p-8 lg:p-10 shadow-2xl">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Full Feature Comparison</h2>
            <p className="text-xs text-slate-400 mt-1">
              Compare architectural specifications and deliverables side-by-side.
            </p>
          </div>
          <div className="text-[11px] text-slate-500 font-mono sm:hidden flex items-center gap-1">
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Scroll horizontally to view all plans</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <table className="w-full min-w-[650px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 px-3 font-bold">Feature / Deliverable</th>
                <th className="py-3 px-3 font-bold text-center">Starter</th>
                <th className="py-3 px-3 font-bold text-center text-[#FF6B35] bg-[#FF6B35]/5 rounded-t-xl">
                  Professional
                </th>
                <th className="py-3 px-3 font-bold text-center">Business</th>
                <th className="py-3 px-3 font-bold text-center">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {comparisonFeatures.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3 text-slate-200 font-medium">{row.name}</td>
                  <td className="py-3 px-3 text-center">{renderValue(row.starterValue)}</td>
                  <td className="py-3 px-3 text-center bg-[#FF6B35]/5">
                    {renderValue(row.professionalValue)}
                  </td>
                  <td className="py-3 px-3 text-center">{renderValue(row.businessValue)}</td>
                  <td className="py-3 px-3 text-center">{renderValue(row.enterpriseValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
