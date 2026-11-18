import React from "react";
import { getPublicPackages } from "@/lib/data-provider";
import { DollarSign, Plus, CheckCircle2, Star } from "lucide-react";



export default async function AdminPackagesPage() {
  const packages = await getPublicPackages();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Pricing Packages CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure starter pricing (from ₹1,399), professional tiers, and comparison features.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#ff5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30">
          <Plus className="w-4 h-4" />
          <span>Add Package</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.slug}
            className="p-6 rounded-3xl bg-[#0E1015] border border-white/10 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-[#FF6B35] font-bold">
                  {pkg.serviceCategory}
                </span>
                {pkg.isFeatured && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FF6B35]/20 text-[#FF6B35] text-[10px] font-bold">
                    Featured
                  </span>
                )}
              </div>

              <h3 className="text-lg font-black text-white">{pkg.name}</h3>
              <div className="text-2xl font-black text-[#FF6B35]">
                {pkg.price > 0 ? `₹${pkg.price.toLocaleString("en-IN")}` : "Custom Quote"}
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {pkg.description}
              </p>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                {pkg.features?.slice(0, 4).map((f: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FF6B35] shrink-0" />
                    <span className="truncate">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 text-xs text-slate-400 flex justify-between">
              <span>Delivery:</span>
              <span className="text-white font-medium">{pkg.deliveryTime}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
