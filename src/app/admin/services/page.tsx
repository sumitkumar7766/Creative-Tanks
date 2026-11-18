import React from "react";
import { getPublicServices } from "@/lib/data-provider";
import { Server, Plus, Clock, ExternalLink } from "lucide-react";



export default async function AdminServicesPage() {
  const services = await getPublicServices();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Services CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage service categories, starting prices, and technical deliverables.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#ff5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30">
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div
            key={srv.slug}
            className="p-6 rounded-3xl bg-[#0E1015] border border-white/10 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase text-[#FF6B35] font-bold">
                {srv.category}
              </span>
              <h3 className="text-lg font-bold text-white">{srv.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {srv.shortDescription}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Starting Price:</span>
                <span className="font-bold text-white">₹{srv.startingPrice?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Delivery Est:</span>
                <span className="text-slate-300">{srv.deliveryTimeline}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <a
                href={`/services/${srv.slug}`}
                target="_blank"
                className="text-xs text-[#FF6B35] font-bold flex items-center gap-1 hover:underline"
              >
                <span>View Service Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
