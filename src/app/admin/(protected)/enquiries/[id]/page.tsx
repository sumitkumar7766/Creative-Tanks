"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import { generateWhatsAppLink } from "@/lib/whatsapp";
import {
  ArrowLeft,
  MessageSquare,
  Mail,
  UserCheck,
  Send,
  Calendar,
  ExternalLink,
  Archive,
  CheckCircle2,
  X,
} from "lucide-react";

export default function AdminEnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();

  const [enquiry, setEnquiry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [emailModal, setEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({ emailType: "quotation", subject: "", message: "" });

  const loadEnquiry = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`);
      const json = await res.json();
      if (json.success) {
        setEnquiry(json.data);
        setFollowUpInput(
          json.data.followUpDate ? String(json.data.followUpDate).slice(0, 10) : ""
        );
        setEmailForm({
          emailType: "quotation",
          subject: `Creative Tanks Quotation — ${json.data.enquiryId}`,
          message: `Hi ${json.data.name},\n\nThank you for reaching out regarding ${json.data.serviceCategory} (${json.data.selectedPackage}). Based on your scope, our estimated project investment is ₹${json.data.estimatedPrice?.toLocaleString("en-IN")}.\n\nLet us know when we can hop on a brief kickoff call.\n\nBest regards,\nCreative Tanks Team`,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadEnquiry();
  }, [loadEnquiry]);

  const handlePatch = async (payload: Record<string, any>) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setEnquiry(json.data);
        showToast("Enquiry updated");
      } else {
        showToast(json.error || "Update failed", "error");
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await handlePatch({ note: noteText.trim(), followUpDate: followUpInput || undefined });
    setNoteText("");
  };

  const handleConvertToClient = async () => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (json.success) {
        showToast("Enquiry converted to Client record!");
        loadEnquiry();
      } else {
        showToast(json.error || "Conversion failed", "error");
      }
    } finally {
      setUpdating(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailForm),
      });
      const json = await res.json();
      if (json.success) {
        showToast(json.message);
        setEmailModal(false);
        loadEnquiry();
        if (!json.smtpConfigured && json.mailtoHref) {
          window.open(json.mailtoHref, "_blank");
        }
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-[#8B96A5]">Loading enquiry details...</div>;
  }

  if (!enquiry) {
    return (
      <div className="p-12 text-center text-xs text-red-400">
        Enquiry not found. <Link href="/admin/enquiries" className="underline">Back to CRM</Link>
      </div>
    );
  }

  // Strictly client-facing WhatsApp link (never includes internalNotes!)
  const whatsappHref = generateWhatsAppLink(enquiry.whatsapp || enquiry.phone, {
    enquiryId: enquiry.enquiryId,
    name: enquiry.name,
    serviceCategory: enquiry.serviceCategory,
    selectedPackage: enquiry.selectedPackage,
    estimatedPrice: enquiry.estimatedPrice,
    budget: enquiry.budget,
    timeline: enquiry.timeline,
  });

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/admin/enquiries")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#FF6B2C]">{enquiry.enquiryId}</span>
              <span className="text-xs text-[#8B96A5]">• {new Date(enquiry.createdAt).toLocaleString()}</span>
            </div>
            <h1 className="text-xl font-black text-[#F5F7FA]">{enquiry.name}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 fill-current" />
            <span>Contact on WhatsApp</span>
          </a>

          <button
            onClick={() => setEmailModal(true)}
            className="px-4 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] text-xs font-semibold text-[#F5F7FA] flex items-center gap-1.5"
          >
            <Mail className="w-3.5 h-3.5 text-[#FF6B2C]" />
            <span>Email / Quote</span>
          </button>

          {enquiry.convertedClientId ? (
            <Link
              href={`/admin/clients/${enquiry.convertedClientId}`}
              className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>View Linked Client</span>
            </Link>
          ) : (
            <button
              onClick={handleConvertToClient}
              disabled={updating}
              className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Convert to Client</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Client, Requirements & Commercial Breakdown */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
              Client Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#8B96A5]">Email:</span>
                <div className="font-semibold text-[#F5F7FA]">{enquiry.email}</div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Phone / WhatsApp:</span>
                <div className="font-semibold text-[#F5F7FA]">
                  {enquiry.phone} / {enquiry.whatsapp || enquiry.phone}
                </div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Company:</span>
                <div className="font-semibold text-[#F5F7FA]">{enquiry.company || "—"}</div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Reference URL:</span>
                <div className="font-semibold text-[#FF9B45] truncate">
                  {enquiry.referenceUrl ? (
                    <a href={enquiry.referenceUrl} target="_blank" rel="noreferrer" className="hover:underline inline-flex items-center gap-1">
                      {enquiry.referenceUrl} <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    "—"
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
              Project Requirements & Scope
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[#8B96A5]">Service:</span>
                <div className="font-bold text-[#F5F7FA] capitalize">{enquiry.serviceCategory}</div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Package:</span>
                <div className="font-bold text-[#FF6B2C] capitalize">{enquiry.selectedPackage}</div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Budget:</span>
                <div className="font-bold text-[#F5F7FA]">{enquiry.budget}</div>
              </div>
              <div>
                <span className="text-[#8B96A5]">Timeline:</span>
                <div className="font-bold text-[#F5F7FA] capitalize">{enquiry.timeline}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] leading-relaxed">
              {enquiry.description}
            </div>

            <div className="flex flex-wrap gap-2">
              {(enquiry.selectedFeatures || []).map((f: string) => (
                <span key={f} className="px-2.5 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] text-[11px] font-semibold">
                  {f}
                </span>
              ))}
              {(enquiry.integrations || []).map((i: string) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 text-[11px] font-semibold">
                  {i}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
              Server Pricing Breakdown
            </h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#8B96A5]">Authoritative Server Estimate:</span>
              <span className="text-2xl font-black text-emerald-400">
                ₹{enquiry.estimatedPrice?.toLocaleString("en-IN") || 0}
              </span>
            </div>
            {enquiry.pricingBreakdown && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#8B96A5] pt-2 border-t border-[#242C38]">
                <div>Base: ₹{enquiry.pricingBreakdown.basePrice}</div>
                <div>Features: +₹{enquiry.pricingBreakdown.featuresTotal}</div>
                <div>Integrations: +₹{enquiry.pricingBreakdown.integrationsTotal}</div>
                <div>Discount: -₹{enquiry.pricingBreakdown.discount || 0}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Internal CRM Pipeline & Private Notes */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
              Internal CRM Controls
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#8B96A5] mb-1">Status</label>
                <select
                  value={enquiry.status}
                  onChange={(e) => handlePatch({ status: e.target.value })}
                  className={inputCls}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="discussion">Discussion</option>
                  <option value="quotation_sent">Quotation Sent</option>
                  <option value="negotiation">Negotiation</option>
                  <option value="converted">Converted</option>
                  <option value="rejected">Rejected</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#8B96A5] mb-1">Priority</label>
                <select
                  value={enquiry.priority || "medium"}
                  onChange={(e) => handlePatch({ priority: e.target.value })}
                  className={inputCls}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#8B96A5] mb-1">Assigned Manager</label>
                <input
                  defaultValue={enquiry.assignedToName || ""}
                  onBlur={(e) => handlePatch({ assignedToName: e.target.value })}
                  placeholder="e.g. Sumit Kumar"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#8B96A5] mb-1">Follow-up Date</label>
                <div className="flex gap-1.5">
                  <input
                    type="date"
                    value={followUpInput}
                    onChange={(e) => {
                      setFollowUpInput(e.target.value);
                      handlePatch({ followUpDate: e.target.value });
                    }}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => handlePatch({ archived: !enquiry.archived })}
              className="w-full py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#8B96A5] hover:text-white flex items-center justify-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{enquiry.archived ? "Restore from Archive" : "Archive Enquiry"}</span>
            </button>
          </div>

          {/* Private Internal Notes Timeline */}
          <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
                Private Internal Notes
              </h2>
              <p className="text-[10px] text-[#8B96A5]">
                Never exposed publicly or included in WhatsApp client messages.
              </p>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {(enquiry.internalNotes || []).length === 0 ? (
                <div className="text-xs text-[#8B96A5] py-4 text-center">No internal notes yet.</div>
              ) : (
                enquiry.internalNotes.map((n: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs space-y-1">
                    <div className="text-[#F5F7FA]">{n.note}</div>
                    <div className="text-[10px] text-[#8B96A5] flex items-center justify-between">
                      <span>{n.author}</span>
                      <span>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add private CRM note..."
                className={inputCls}
              />
              <button
                type="submit"
                disabled={updating}
                className="px-3.5 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Email / Quotation Modal */}
      {emailModal && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSendEmail}
            className="w-full max-w-lg rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA]">Send Client Email / Quotation</h3>
              <button type="button" onClick={() => setEmailModal(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">Email Type</label>
              <select
                value={emailForm.emailType}
                onChange={(e) => setEmailForm({ ...emailForm, emailType: e.target.value })}
                className={inputCls}
              >
                <option value="quotation">Formal Quotation</option>
                <option value="followup">Follow-up Message</option>
                <option value="general">General Reply</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">Subject</label>
              <input
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">Message</label>
              <textarea
                rows={6}
                value={emailForm.message}
                onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                className={inputCls}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEmailModal(false)}
                className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updating}
                className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
              >
                Send & Log in CRM
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
