"use client";

import React, { useState, useEffect } from "react";
import {
  EnquiriesLineChart,
  DonutDistributionChart,
  HorizontalBarChart,
} from "@/components/admin/DashboardCharts";
import { Eye, MessageSquare, Sparkles, TrendingUp, MousePointerClick } from "lucide-react";

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/analytics?range=${range}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
      })
      .finally(() => setLoading(false));
  }, [range]);

  const a = data?.analytics || {};
  const kpis = data?.kpis || {};
  const charts = data?.charts || {};

  const funnelSteps = [
    { label: "Page Views", count: a.pageViews || 0 },
    { label: "Project & Service Views", count: (a.projectViews || 0) + (a.serviceViews || 0) },
    { label: "Pricing Page Visits", count: a.pricingViews || 0 },
    { label: "Requirement Builder Starts", count: a.builderStarts || 0 },
    { label: "Enquiries Submitted", count: kpis.totalEnquiries || 0 },
    { label: "Converted Clients", count: kpis.convertedClients || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">
            Analytics & Lead Conversion
          </h1>
          <p className="text-xs text-[#8B96A5]">
            Live visitor telemetry, funnel progression, and acquisition insights backed by MongoDB.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#121720] border border-[#242C38] p-1 text-xs">
          {[
            { id: "today", label: "Today" },
            { id: "7d", label: "7 Days" },
            { id: "30d", label: "30 Days" },
            { id: "90d", label: "90 Days" },
            { id: "12m", label: "12 Months" },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                range === opt.id ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real Telemetry Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-1.5">
          <div className="text-[11px] text-[#8B96A5] flex items-center justify-between">
            <span>Page Views</span> <Eye className="w-4 h-4 text-[#FF6B2C]" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">{loading ? "—" : a.pageViews ?? 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-1.5">
          <div className="text-[11px] text-[#8B96A5] flex items-center justify-between">
            <span>Pricing Views</span> <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">{loading ? "—" : a.pricingViews ?? 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-1.5">
          <div className="text-[11px] text-[#8B96A5] flex items-center justify-between">
            <span>Builder Starts</span> <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">{loading ? "—" : a.builderStarts ?? 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-1.5">
          <div className="text-[11px] text-[#8B96A5] flex items-center justify-between">
            <span>WhatsApp Clicks</span> <MousePointerClick className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">{loading ? "—" : a.whatsappClicks ?? 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#F5F7FA]">Enquiries Over Time</h2>
          <EnquiriesLineChart data={charts.enquiriesTimeline || []} />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#F5F7FA]">Conversion Funnel</h2>
          <HorizontalBarChart data={funnelSteps} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#F5F7FA]">Enquiry Sources</h2>
          <DonutDistributionChart data={charts.enquiriesBySource || []} />
        </div>

        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#F5F7FA]">Popular Viewed Projects</h2>
          <HorizontalBarChart
            data={(a.topViewedProjects || []).map((p: any) => ({
              label: p._id,
              count: p.views,
            }))}
            emptyLabel="Visit public project pages to track live project views"
          />
        </div>
      </div>
    </div>
  );
}
