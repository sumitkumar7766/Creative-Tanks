"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import {
  Search,
  Download,
  ExternalLink,
  MessageSquare,
  Calendar,
  ArrowUpRight,
  Archive,
} from "lucide-react";

const STATUS_BADGE: Record<string, string> = {
  new: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  contacted: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  discussion: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  quotation_sent: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  negotiation: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  converted: "bg-green-500/20 text-green-300 border-green-500/40",
  rejected: "bg-red-500/15 text-red-400 border-red-500/30",
  closed: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

export default function AdminEnquiriesPage() {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "15",
        search,
        status: statusFilter,
        source: sourceFilter,
        archived: String(showArchived),
      });
      const res = await fetch(`/api/admin/enquiries?${qs}`);
      const json = await res.json();
      if (json.success) {
        setEnquiries(json.data || []);
        setPagination(json.pagination || { total: 0, totalPages: 1 });
      }
    } catch {
      showToast("Failed to load enquiries", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sourceFilter, showArchived, showToast]);

  useEffect(() => {
    const t = setTimeout(loadEnquiries, 200);
    return () => clearTimeout(t);
  }, [loadEnquiries]);

  const handleQuickStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if ((await res.json()).success) {
      showToast(`Status updated to ${status}`);
      loadEnquiries();
    }
  };

  const exportCSV = () => {
    if (enquiries.length === 0) return;
    const headers = [
      "EnquiryID",
      "Name",
      "Email",
      "Phone",
      "Company",
      "Service",
      "Package",
      "Budget",
      "EstimatedPrice",
      "Source",
      "Status",
      "CreatedAt",
    ];
    const rows = enquiries.map((e) => [
      e.enquiryId,
      `"${e.name || ""}"`,
      e.email,
      e.phone,
      `"${e.company || ""}"`,
      `"${e.serviceCategory || ""}"`,
      e.selectedPackage || "",
      `"${e.budget || ""}"`,
      e.estimatedPrice || 0,
      e.source || "builder",
      e.status,
      new Date(e.createdAt).toISOString(),
    ]);
    const csv = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = `creative_tanks_enquiries_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const inputCls =
    "px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Enquiry CRM</h1>
          <p className="text-xs text-[#8B96A5]">
            Track incoming project enquiries, schedule follow-ups, quote, and convert to clients.
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="px-4 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] text-xs font-bold text-[#F5F7FA] flex items-center gap-2 self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-[#FF6B2C]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ID, name, email, phone, scope..."
            className={`${inputCls} w-full pl-9`}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={inputCls}
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="discussion">Discussion</option>
          <option value="quotation_sent">Quotation Sent</option>
          <option value="negotiation">Negotiation</option>
          <option value="converted">Converted</option>
          <option value="rejected">Rejected</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(1);
          }}
          className={inputCls}
        >
          <option value="all">All Sources</option>
          <option value="builder">3D Requirement Builder</option>
          <option value="contact_modal">Contact Form</option>
          <option value="service_page">Service Page</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="referral">Referral</option>
        </select>

        <button
          type="button"
          onClick={() => setShowArchived(!showArchived)}
          className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
            showArchived
              ? "bg-[#FF6B2C]/20 border-[#FF6B2C] text-[#FF6B2C]"
              : "bg-[#08090D] border-[#242C38] text-[#8B96A5]"
          }`}
        >
          <Archive className="w-3.5 h-3.5" />
          <span>{showArchived ? "Including Archived" : "Active Only"}</span>
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#8B96A5]">Loading enquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#8B96A5]">
            No enquiries matched your filters.
          </div>
        ) : (
          <table className="w-full min-w-[920px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                <th className="p-3.5 font-semibold">Enquiry ID</th>
                <th className="p-3.5 font-semibold">Client</th>
                <th className="p-3.5 font-semibold">Service & Package</th>
                <th className="p-3.5 font-semibold">Budget / Estimate</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold">Date</th>
                <th className="p-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {enquiries.map((e) => (
                <tr key={e._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5 font-mono font-bold text-[#FF6B2C]">
                    <Link href={`/admin/enquiries/${e._id}`} className="hover:underline">
                      {e.enquiryId}
                    </Link>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-[#F5F7FA]">{e.name}</div>
                    <div className="text-[11px] text-[#8B96A5]">
                      {e.email} • {e.phone}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="font-medium text-[#F5F7FA] capitalize">{e.serviceCategory}</div>
                    <div className="text-[11px] text-[#8B96A5] capitalize">
                      {e.selectedPackage || "Custom"} • {e.source}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-emerald-400">
                      ₹{e.estimatedPrice?.toLocaleString("en-IN") || 0}
                    </div>
                    <div className="text-[11px] text-[#8B96A5]">{e.budget}</div>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={e.status}
                      onChange={(ev) => handleQuickStatus(e._id, ev.target.value)}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border bg-transparent cursor-pointer ${
                        STATUS_BADGE[e.status] || STATUS_BADGE.new
                      }`}
                    >
                      <option value="new" className="bg-[#121720]">New</option>
                      <option value="contacted" className="bg-[#121720]">Contacted</option>
                      <option value="discussion" className="bg-[#121720]">Discussion</option>
                      <option value="quotation_sent" className="bg-[#121720]">Quotation Sent</option>
                      <option value="negotiation" className="bg-[#121720]">Negotiation</option>
                      <option value="converted" className="bg-[#121720]">Converted</option>
                      <option value="rejected" className="bg-[#121720]">Rejected</option>
                      <option value="closed" className="bg-[#121720]">Closed</option>
                    </select>
                  </td>
                  <td className="p-3.5 text-[#8B96A5]">
                    {new Date(e.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={generateWhatsAppLink(e.whatsapp || e.phone, {
                          enquiryId: e.enquiryId,
                          name: e.name,
                          serviceCategory: e.serviceCategory,
                          selectedPackage: e.selectedPackage,
                          estimatedPrice: e.estimatedPrice,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors"
                        title="Contact on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        href={`/admin/enquiries/${e._id}`}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] hover:bg-[#FF6B2C] hover:text-white font-bold text-[11px] flex items-center gap-1 transition-colors"
                      >
                        <span>Manage</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {enquiries.map((e) => (
          <Link
            key={e._id}
            href={`/admin/enquiries/${e._id}`}
            className="block p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-xs text-[#FF6B2C]">{e.enquiryId}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                  STATUS_BADGE[e.status] || STATUS_BADGE.new
                }`}
              >
                {e.status}
              </span>
            </div>
            <div>
              <div className="text-sm font-bold text-[#F5F7FA]">{e.name}</div>
              <div className="text-xs text-[#8B96A5]">
                {e.serviceCategory} • ₹{e.estimatedPrice?.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#8B96A5] pt-2 border-t border-[#242C38]">
              <span>{e.phone}</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {new Date(e.createdAt).toLocaleDateString()}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-[#8B96A5]">
        <span>
          Page {page} of {pagination.totalPages} ({pagination.total} total)
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] disabled:opacity-40"
          >
            Prev
          </button>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
