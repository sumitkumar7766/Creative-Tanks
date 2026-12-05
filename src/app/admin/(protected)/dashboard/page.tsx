"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  FolderGit2,
  Globe,
  Trophy,
  MessageSquareText,
  BellRing,
  Briefcase,
  IndianRupee,
  Plus,
  ArrowUpRight,
  Clock,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

const EnquiriesLineChart = dynamic(
  () => import("@/components/admin/DashboardCharts").then((m) => m.EnquiriesLineChart),
  { ssr: false, loading: () => <div className="h-56 rounded-xl bg-[#0D1016] animate-pulse" /> }
);
const DonutDistributionChart = dynamic(
  () => import("@/components/admin/DashboardCharts").then((m) => m.DonutDistributionChart),
  { ssr: false, loading: () => <div className="h-56 rounded-xl bg-[#0D1016] animate-pulse" /> }
);
const HorizontalBarChart = dynamic(
  () => import("@/components/admin/DashboardCharts").then((m) => m.HorizontalBarChart),
  { ssr: false, loading: () => <div className="h-56 rounded-xl bg-[#0D1016] animate-pulse" /> }
);

export default function AdminDashboardPage() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<any>(null);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async (selectedRange: string) => {
    setLoading(true);
    try {
      const [analyticsRes, settingsRes] = await Promise.all([
        fetch(`/api/admin/analytics?range=${selectedRange}`),
        fetch("/api/admin/settings"),
      ]);
      const analyticsJson = await analyticsRes.json();
      const settingsJson = await settingsRes.json();
      if (analyticsJson.success) setData(analyticsJson.data);
      if (settingsJson.success && settingsJson.data) {
        setMaintenanceEnabled(Boolean(settingsJson.data.maintenanceMode?.enabled));
      }
    } catch {
      // handled in UI state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(range);
  }, [range]);

  const kpis = data?.kpis || {};
  const charts = data?.charts || {};
  const recent = data?.recent || {};

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const quickActions = [
    { label: "Add Project", href: "/admin/projects/create", icon: FolderGit2 },
    { label: "Add Achievement", href: "/admin/achievements/create", icon: Trophy },
    { label: "Add Service", href: "/admin/services/create", icon: Plus },
    { label: "Create Package", href: "/admin/packages/create", icon: IndianRupee },
    { label: "New Enquiries", href: "/admin/enquiries?status=new", icon: MessageSquareText },
    { label: "Upload Media", href: "/admin/media", icon: Globe },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">
              Welcome back, Admin
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                maintenanceEnabled
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                  : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
              }`}
            >
              {maintenanceEnabled ? (
                <AlertTriangle className="w-3 h-3" />
              ) : (
                <CheckCircle2 className="w-3 h-3" />
              )}
              <span>{maintenanceEnabled ? "Maintenance Mode" : "Website Online"}</span>
            </span>
          </div>
          <p className="text-xs text-[#8B96A5] mt-1">
            Here&apos;s what&apos;s happening with Creative Tanks today. • {todayFormatted}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {quickActions.map((qa) => (
            <Link
              key={qa.href}
              href={qa.href}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D1016] hover:bg-[#FF6B2C] border border-[#242C38] hover:border-[#FF6B2C] text-xs font-semibold text-[#F5F7FA] transition-colors"
            >
              <qa.icon className="w-3.5 h-3.5 text-[#FF6B2C] group-hover:text-white" />
              <span>{qa.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>Total Projects</span>
            <FolderGit2 className="w-4 h-4 text-[#FF6B2C]" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">
            {loading ? "—" : kpis.totalProjects ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>Live Projects</span>
            <Globe className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            {loading ? "—" : kpis.liveProjects ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>Achievements</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">
            {loading ? "—" : kpis.publishedAchievements ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>Total Enquiries</span>
            <MessageSquareText className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">
            {loading ? "—" : kpis.totalEnquiries ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>New Enquiries</span>
            <BellRing className="w-4 h-4 text-[#FF6B2C]" />
          </div>
          <div className="text-2xl font-black text-[#FF6B2C]">
            {loading ? "—" : kpis.newEnquiries ?? 0}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
            <span>Converted Clients</span>
            <Briefcase className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-[#F5F7FA]">
            {loading ? "—" : kpis.convertedClients ?? 0}
          </div>
        </div>

        {kpis.totalPipelineValue > 0 && (
          <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-[#8B96A5] text-[11px] font-medium">
              <span>Enquiry Value</span>
              <IndianRupee className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 truncate">
              ₹{Number(kpis.totalPipelineValue).toLocaleString("en-IN")}
            </div>
          </div>
        )}
      </div>

      {/* Charts Row 1: Enquiries Overview + Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#F5F7FA]">Enquiries Overview</h2>
              <p className="text-[11px] text-[#8B96A5]">
                Actual submitted leads over selected period
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[#0D1016] border border-[#242C38] p-0.5 text-[11px]">
              {[
                { id: "7d", label: "7 Days" },
                { id: "30d", label: "30 Days" },
                { id: "90d", label: "90 Days" },
                { id: "12m", label: "12 Months" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setRange(opt.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                    range === opt.id
                      ? "bg-[#FF6B2C] text-white"
                      : "text-[#8B96A5] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <EnquiriesLineChart data={charts.enquiriesTimeline || []} />
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#F5F7FA]">Enquiry Status Distribution</h2>
            <p className="text-[11px] text-[#8B96A5]">Pipeline breakdown by CRM stage</p>
          </div>
          <DonutDistributionChart
            data={charts.enquiriesByStatus || []}
            emptyLabel="No enquiries submitted yet"
          />
        </div>
      </div>

      {/* Charts Row 2: Project Distribution + Enquiry Sources */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#F5F7FA]">Project Distribution by Category</h2>
            <p className="text-[11px] text-[#8B96A5]">Client, Product, Innovation & Hackathon builds</p>
          </div>
          <HorizontalBarChart
            data={(charts.projectsByCategory || []).map((p: any) => ({
              label: p._id || "other",
              count: p.count,
            }))}
          />
        </div>

        <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#F5F7FA]">Enquiry Sources</h2>
            <p className="text-[11px] text-[#8B96A5]">Acquisition channels from live enquiries</p>
          </div>
          <DonutDistributionChart
            data={charts.enquiriesBySource || []}
            emptyLabel="No enquiry sources recorded yet"
          />
        </div>
      </div>

      {/* Bottom Operational Feeds: Recent Enquiries, Recent Projects, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Enquiries */}
        <div className="lg:col-span-5 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F5F7FA]">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs text-[#FF6B2C] hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-2.5">
            {(recent.enquiries || []).length === 0 ? (
              <div className="text-xs text-[#8B96A5] py-8 text-center">No enquiries yet.</div>
            ) : (
              recent.enquiries.map((enq: any) => (
                <Link
                  key={enq._id}
                  href={`/admin/enquiries/${enq._id}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#F5F7FA] truncate">{enq.name}</span>
                      <span className="text-[10px] font-mono text-[#FF6B2C]">{enq.enquiryId}</span>
                    </div>
                    <div className="text-[11px] text-[#8B96A5] truncate">
                      {enq.serviceCategory} • {enq.budget}
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/5 text-[#F5F7FA]">
                      {enq.status}
                    </span>
                    <div className="text-[10px] text-[#8B96A5] mt-1">
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="lg:col-span-4 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F5F7FA]">Recent Projects</h2>
            <Link href="/admin/projects" className="text-xs text-[#FF6B2C] hover:underline">
              Manage →
            </Link>
          </div>
          <div className="space-y-2.5">
            {(recent.projects || []).map((proj: any) => (
              <Link
                key={proj._id}
                href={`/admin/projects/${proj._id}/edit`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 transition-colors"
              >
                <img
                  src={proj.coverImage}
                  alt={proj.title}
                  className="w-12 h-9 rounded-lg object-cover bg-black/40 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#F5F7FA] truncate">{proj.title}</div>
                  <div className="text-[11px] text-[#8B96A5] capitalize truncate">
                    {(proj.projectType || "client").replace(/_/g, " ")} • {proj.status}
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#8B96A5] shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-3 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#F5F7FA]">Recent Activity</h2>
            <Link href="/admin/activity-logs" className="text-xs text-[#FF6B2C] hover:underline">
              Logs →
            </Link>
          </div>
          <div className="space-y-3">
            {(recent.activity || []).length === 0 ? (
              <div className="text-xs text-[#8B96A5] py-8 text-center">No recent events.</div>
            ) : (
              recent.activity.map((act: any) => (
                <div key={act._id} className="flex items-start gap-2.5 text-xs">
                  <Activity className="w-3.5 h-3.5 text-[#FF6B2C] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[#F5F7FA] leading-snug">{act.details}</div>
                    <div className="text-[10px] text-[#8B96A5] flex items-center gap-1 mt-0.5">
                      <span>{act.userEmail.split("@")[0]}</span>
                      <span>•</span>
                      <Clock className="w-2.5 h-2.5" />
                      <span>{new Date(act.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
