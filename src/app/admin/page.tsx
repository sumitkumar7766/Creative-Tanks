import React from "react";
import {
  getPublicProjects,
  getPublicAchievements,
  getPublicServices,
  getPublicPackages,
  getAllEnquiries,
} from "@/lib/data-provider";
import {
  MessageSquare,
  FolderGit2,
  Trophy,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import { generateWhatsAppLink } from "@/lib/whatsapp";



export default async function AdminDashboardPage() {
  const [projects, achievements, services, packages, enquiries] = await Promise.all([
    getPublicProjects(),
    getPublicAchievements(),
    getPublicServices(),
    getPublicPackages(),
    getAllEnquiries(),
  ]);

  const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;
  const convertedCount = enquiries.filter((e) => e.status === "converted").length;
  const pipelineValue = enquiries.reduce((sum, e) => sum + (e.estimatedPrice || 0), 0);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Executive Dashboard</h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time business performance, incoming client enquiries, and CMS inventory.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-2xl bg-[#0E1015] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Enquiries</span>
            <div className="w-8 h-8 rounded-lg bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{enquiries.length}</div>
          <div className="text-[11px] text-emerald-400 font-medium">
            {newEnquiriesCount} action required
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0E1015] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Active Projects</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <FolderGit2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{projects.length}</div>
          <div className="text-[11px] text-slate-400 font-medium">
            {projects.filter((p) => p.status === "live").length} live in production
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0E1015] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Hackathon Trophies</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{achievements.length}</div>
          <div className="text-[11px] text-amber-400 font-medium">All national honors verified</div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0E1015] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Pipeline Value</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-400">
            ₹{pipelineValue.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            {convertedCount} deals closed
          </div>
        </div>
      </div>

      {/* Recent Enquiries Table */}
      <div className="rounded-3xl bg-[#0E1015] border border-white/10 p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Client Enquiries</h2>
            <p className="text-xs text-slate-400">
              Submitted via online requirement builder and direct contact forms.
            </p>
          </div>
          <a
            href="/admin/enquiries"
            className="text-xs font-semibold text-[#FF6B35] hover:underline"
          >
            Open Full CRM →
          </a>
        </div>

        {enquiries.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400">
            No enquiries recorded yet. Test the custom builder at{" "}
            <a href="/build-your-project" className="text-[#FF6B35] underline">
              /build-your-project
            </a>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-3 px-2">Enquiry ID</th>
                  <th className="py-3 px-2">Client Name</th>
                  <th className="py-3 px-2">Service</th>
                  <th className="py-3 px-2">Estimate</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2 text-right">Quick WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {enquiries.slice(0, 8).map((enq) => {
                  const statusColors: Record<string, string> = {
                    new: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
                    contacted: "bg-blue-500/15 text-blue-400 border-blue-500/30",
                    discussion: "bg-purple-500/15 text-purple-400 border-purple-500/30",
                    converted: "bg-green-500/20 text-green-300 border-green-500/40",
                    closed: "bg-slate-500/15 text-slate-400 border-slate-500/30",
                  };
                  const color = statusColors[enq.status] || statusColors.new;

                  return (
                    <tr key={enq.enquiryId} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-2 font-mono font-bold text-[#FF6B35]">
                        {enq.enquiryId}
                      </td>
                      <td className="py-3 px-2 font-medium text-white">
                        {enq.name}
                        {enq.company && (
                          <span className="block text-[10px] text-slate-400">{enq.company}</span>
                        )}
                      </td>
                      <td className="py-3 px-2">{enq.serviceCategory}</td>
                      <td className="py-3 px-2 font-bold text-white">
                        ₹{enq.estimatedPrice?.toLocaleString("en-IN") || "Quote"}
                      </td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${color}`}
                        >
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <a
                          href={generateWhatsAppLink(enq.whatsapp || enq.phone, {
                            enquiryId: enq.enquiryId,
                            name: enq.name,
                            serviceCategory: enq.serviceCategory,
                            selectedPackage: enq.selectedPackage,
                            estimatedPrice: enq.estimatedPrice,
                          })}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-white font-bold text-[11px] transition-colors"
                        >
                          <span>Reply</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
