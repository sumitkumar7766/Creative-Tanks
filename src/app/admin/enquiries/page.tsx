"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Search,
  Filter,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  Send,
} from "lucide-react";
import { generateWhatsAppLink } from "@/lib/whatsapp";

export default function AdminEnquiriesCRMPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnq, setSelectedEnq] = useState<any>(null);
  const [newNote, setNewNote] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchEnquiries = async () => {
    try {
      const res = await fetch("/api/admin/enquiries");
      const data = await res.json();
      if (data.success) {
        setEnquiries(data.data);
      }
    } catch (err) {
      console.error("Enquiries fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdating(true);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setEnquiries((prev) =>
          prev.map((e) => (e._id === id || e.enquiryId === id ? { ...e, status: newStatus } : e))
        );
        if (selectedEnq && (selectedEnq._id === id || selectedEnq.enquiryId === id)) {
          setSelectedEnq({ ...selectedEnq, status: newStatus });
        }
      }
    } catch (err) {
      alert("Status update failed");
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async (id: string) => {
    if (!newNote.trim()) return;
    setUpdating(true);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: selectedEnq?.status || "contacted",
          note: newNote.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const noteObj = { note: newNote.trim(), author: "Admin", createdAt: new Date() };
        setSelectedEnq((prev: any) => ({
          ...prev,
          internalNotes: [...(prev.internalNotes || []), noteObj],
        }));
        setNewNote("");
      }
    } catch (err) {
      alert("Note failed to save");
    } finally {
      setUpdating(false);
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
      "Status",
      "CreatedAt",
    ];
    const rows = enquiries.map((e) => [
      e.enquiryId,
      `"${e.name}"`,
      e.email,
      e.phone,
      `"${e.company || ""}"`,
      `"${e.serviceCategory}"`,
      e.selectedPackage,
      `"${e.budget}"`,
      e.estimatedPrice,
      e.status,
      new Date(e.createdAt).toISOString(),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `creative_tanks_enquiries_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = enquiries.filter((e) => {
    const matchesSearch =
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.email?.toLowerCase().includes(search.toLowerCase()) ||
      e.enquiryId?.toLowerCase().includes(search.toLowerCase()) ||
      e.company?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Enquiries CRM</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage incoming client leads, status pipeline, notes, and direct WhatsApp replies.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-bold flex items-center gap-2 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-[#FF6B35]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 rounded-2xl bg-[#0E1015] border border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name, email, company, or CT enquiry ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B35]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-[#161922] border border-white/10 text-xs text-white focus:outline-none focus:border-[#FF6B35]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="discussion">In Discussion</option>
            <option value="quotation_sent">Quotation Sent</option>
            <option value="converted">Converted (Closed)</option>
            <option value="rejected">Rejected</option>
            <option value="closed">Archived</option>
          </select>
        </div>
      </div>

      {/* Main CRM Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enquiries List */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0E1015] border border-white/10 p-4 space-y-2">
          {loading ? (
            <div className="text-center py-12 text-xs text-slate-400">Loading CRM data...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400">No matching enquiries found.</div>
          ) : (
            filtered.map((enq) => {
              const active = selectedEnq?.enquiryId === enq.enquiryId;
              return (
                <div
                  key={enq.enquiryId}
                  onClick={() => setSelectedEnq(enq)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    active
                      ? "bg-[#FF6B35]/15 border-[#FF6B35]"
                      : "bg-white/5 border-white/5 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-[#FF6B35]">
                        {enq.enquiryId}
                      </span>
                      <span className="text-xs font-bold text-white">{enq.name}</span>
                    </div>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {enq.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{enq.serviceCategory}</span>
                    <span className="font-bold text-white">
                      ₹{enq.estimatedPrice?.toLocaleString("en-IN") || "Quote"}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-1 italic">
                    {enq.description}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Enquiry Details & Notes Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0E1015] border border-white/10 p-6 space-y-6">
          {selectedEnq ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-[#FF6B35] font-bold">
                    {selectedEnq.enquiryId}
                  </span>
                  <h2 className="text-lg font-bold text-white">{selectedEnq.name}</h2>
                  <div className="text-xs text-slate-400">
                    {selectedEnq.email} • {selectedEnq.phone}
                  </div>
                </div>

                <a
                  href={generateWhatsAppLink(selectedEnq.whatsapp || selectedEnq.phone, {
                    enquiryId: selectedEnq.enquiryId,
                    name: selectedEnq.name,
                    serviceCategory: selectedEnq.serviceCategory,
                    selectedPackage: selectedEnq.selectedPackage,
                    estimatedPrice: selectedEnq.estimatedPrice,
                  })}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-current" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Pipeline Status
                </label>
                <select
                  value={selectedEnq.status}
                  disabled={updating}
                  onChange={(e) =>
                    handleStatusChange(selectedEnq._id || selectedEnq.enquiryId, e.target.value)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#161922] border border-white/10 text-xs text-white"
                >
                  <option value="new">New Lead</option>
                  <option value="contacted">Contacted</option>
                  <option value="discussion">In Discussion</option>
                  <option value="quotation_sent">Quotation Sent</option>
                  <option value="converted">Converted (Won)</option>
                  <option value="rejected">Rejected</option>
                  <option value="closed">Closed / Archived</option>
                </select>
              </div>

              {/* Details breakdown */}
              <div className="space-y-2 text-xs text-slate-300 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div>
                  <strong className="text-white">Service:</strong> {selectedEnq.serviceCategory}
                </div>
                <div>
                  <strong className="text-white">Package:</strong> {selectedEnq.selectedPackage}
                </div>
                <div>
                  <strong className="text-white">Budget:</strong> {selectedEnq.budget}
                </div>
                <div>
                  <strong className="text-white">Timeline:</strong> {selectedEnq.timeline}
                </div>
                <div>
                  <strong className="text-white">Price Estimate:</strong> ₹
                  {selectedEnq.estimatedPrice?.toLocaleString("en-IN")}
                </div>
                <div className="pt-2 border-t border-white/10">
                  <strong className="text-white">Project Scope:</strong>
                  <p className="mt-1 text-slate-300 leading-relaxed italic">
                    {selectedEnq.description}
                  </p>
                </div>
              </div>

              {/* Internal Notes CRM */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Private Internal Notes
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedEnq.internalNotes?.map((n: any, idx: number) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-white/5 text-xs text-slate-300">
                      <div>{n.note}</div>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {n.author} • {new Date(n.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add an internal follow-up note..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none"
                  />
                  <button
                    onClick={() => handleAddNote(selectedEnq._id || selectedEnq.enquiryId)}
                    disabled={updating}
                    className="px-3 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-bold"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-xs text-slate-500">
              Select an enquiry from the list to view requirements, pipeline status, and notes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
