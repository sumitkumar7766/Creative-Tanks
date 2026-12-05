"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Trophy,
  ExternalLink,
  Upload,
  Loader2,
  Trash2,
  Calendar,
  MapPin,
  Search,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { uploadEventAsset } from "@/components/events/event-types";

const RESULTS = [
  "Winner",
  "First Place",
  "Second Place",
  "Third Place",
  "Finalist",
  "Grand Finalist",
  "Top Rank",
  "Special Award",
  "Participation",
  "Other",
];

const INITIAL_FORM = {
  name: "",
  organizer: "",
  projectSubmitted: "",
  startDate: "",
  mode: "hybrid",
  location: "",
  result: "Winner",
  prize: "",
  technologies: "",
  certificate: "",
  proofUrl: "",
  description: "",
};

export default function TeamHackathonsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCert, setUploadingCert] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "approved" | "pending" | "rejected">("all");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/team/hackathons", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setItems(data.data || []);
      } else {
        setFeedback({ type: "error", text: data.error || "Failed to load hackathons." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while loading hackathons." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUploadCert(file?: File | null) {
    if (!file) return;
    setUploadingCert(true);
    setFeedback(null);
    try {
      const url = await uploadEventAsset(file, "team", "creative-tanks/hackathons");
      setForm((prev) => ({ ...prev, certificate: url }));
      setFeedback({ type: "success", text: "Certificate uploaded successfully." });
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Certificate upload failed." });
    } finally {
      setUploadingCert(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/team/hackathons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.error || "Submission failed." });
        return;
      }
      setForm(INITIAL_FORM);
      setFeedback({
        type: "success",
        text: "Hackathon submitted for Admin verification.",
      });
      await load();
    } catch {
      setFeedback({ type: "error", text: "Network error while submitting hackathon." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleWithdraw(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/team/hackathons?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.error || "Could not withdraw submission." });
        return;
      }
      setItems((prev) => prev.filter((item) => item._id !== id));
      setFeedback({ type: "success", text: "Pending submission withdrawn." });
    } catch {
      setFeedback({ type: "error", text: "Network error while removing entry." });
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (statusFilter !== "all" && item.approvalStatus !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${item.name} ${item.organizer} ${item.projectSubmitted || ""} ${item.result || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, search]);

  const counts = useMemo(
    () => ({
      all: items.length,
      approved: items.filter((i) => i.approvalStatus === "approved").length,
      pending: items.filter((i) => i.approvalStatus === "pending").length,
      rejected: items.filter((i) => i.approvalStatus === "rejected").length,
    }),
    [items]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#FF6B2C]" /> My Hackathons
          </h1>
          <p className="text-xs text-[#8B96A5] mt-1">
            Submit hackathon participation and awards for Admin verification, or collaborate inside live team events.
          </p>
        </div>
        <Link
          href="/team/events"
          className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF6B2C]" /> Open Active Events
        </Link>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] opacity-75 hover:opacity-100 font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3"
        >
          <h2 className="font-bold text-sm text-white">Submit Hackathon Participation</h2>
          <input
            required
            placeholder="Hackathon Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <input
            required
            placeholder="Organizer *"
            value={form.organizer}
            onChange={(e) => setForm({ ...form, organizer: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <input
            placeholder="Project Submitted"
            value={form.projectSubmitted}
            onChange={(e) => setForm({ ...form, projectSubmitted: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-[#8B96A5] mb-1">Event Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#8B96A5] mb-1">Mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              >
                <option value="hybrid">Hybrid</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.result}
              onChange={(e) => setForm({ ...form, result: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            >
              {RESULTS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              placeholder="Location / City"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>

          <input
            placeholder="Prize / Honor (e.g., 1st Runner Up, ₹50,000)"
            value={form.prize}
            onChange={(e) => setForm({ ...form, prize: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <input
            placeholder="Technologies (comma separated, e.g. Next.js, AI)"
            value={form.technologies}
            onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <div className="space-y-1.5">
            <div className="flex gap-2">
              <input
                placeholder="Certificate URL"
                value={form.certificate}
                onChange={(e) => setForm({ ...form, certificate: e.target.value })}
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
              <label className="px-3 py-2 rounded-xl bg-[#1A2130] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white cursor-pointer flex items-center gap-1 shrink-0">
                {uploadingCert ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B2C]" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" />
                )}
                <span>{uploadingCert ? "..." : "Upload"}</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  disabled={uploadingCert}
                  onChange={(e) => handleUploadCert(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          <input
            placeholder="Official Proof URL (Devfolio, Unstop, GitHub)"
            value={form.proofUrl}
            onChange={(e) => setForm({ ...form, proofUrl: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <textarea
            rows={2}
            placeholder="Short summary of your solution or role..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <button
            type="submit"
            disabled={submitting || uploadingCert}
            className="w-full py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF7F47] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {submitting ? "Submitting..." : "Submit for Verification"}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "approved", "pending", "rejected"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                    statusFilter === status
                      ? "bg-[#FF6B2C] text-white"
                      : "bg-[#0D1016] text-[#8B96A5] hover:text-white border border-[#242C38]"
                  }`}
                >
                  {status} ({counts[status]})
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hackathons..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse space-y-2.5"
                >
                  <div className="h-4 w-1/3 bg-[#1E2633] rounded" />
                  <div className="h-3 w-1/2 bg-[#1E2633] rounded" />
                  <div className="h-3 w-2/3 bg-[#1E2633] rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/25 flex items-center justify-center mx-auto">
                <Trophy className="w-6 h-6 text-[#FF6B2C]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-white">
                  {items.length === 0
                    ? "No hackathon records yet"
                    : "No matching hackathons found"}
                </h3>
                <p className="text-xs text-[#8B96A5] max-w-md mx-auto">
                  {items.length === 0
                    ? "Use the submission form on the left to log a past hackathon, upload your certificate, and request Admin verification."
                    : "Try clearing the search query or switching the verification status filter above."}
                </p>
              </div>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setSearch("");
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] text-xs font-bold text-[#FF6B2C]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((h) => (
                <div
                  key={h._id}
                  className="p-4 sm:p-5 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#334155] transition-colors space-y-3"
                >
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div className="space-y-1">
                      <h3 className="font-bold text-sm text-white">{h.name}</h3>
                      <p className="text-xs text-[#8B96A5]">
                        {h.organizer} •{" "}
                        <span className="text-white font-semibold">{h.result}</span>
                        {h.prize ? ` (${h.prize})` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-lg font-bold capitalize ${
                          h.approvalStatus === "approved"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : h.approvalStatus === "rejected"
                            ? "bg-red-500/15 text-red-400"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {h.approvalStatus}
                      </span>
                      {h.approvalStatus === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleWithdraw(h._id)}
                          disabled={deletingId === h._id}
                          title="Withdraw pending submission"
                          className="p-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] hover:border-red-500/40 text-[#8B96A5] hover:text-red-400 disabled:opacity-50"
                        >
                          {deletingId === h._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8B96A5]">
                    {h.startDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#FF6B2C]" />
                        {new Date(h.startDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                    <span className="flex items-center gap-1 capitalize">
                      <MapPin className="w-3 h-3 text-[#FF6B2C]" />
                      {h.mode}
                      {h.location ? ` • ${h.location}` : ""}
                    </span>
                    {h.projectSubmitted && (
                      <span className="text-white/90">
                        Project: <strong>{h.projectSubmitted}</strong>
                      </span>
                    )}
                  </div>

                  {h.description && (
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{h.description}</p>
                  )}

                  {Array.isArray(h.technologies) && h.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {h.technologies.map((tech: string) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md bg-[#0D1016] border border-[#242C38] text-[10px] text-[#CBD5E1]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {(h.certificate || h.proofUrl) && (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {h.certificate && (
                        <a
                          href={h.certificate}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#FF6B2C] hover:underline flex items-center gap-1 font-semibold"
                        >
                          Certificate <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {h.proofUrl && (
                        <a
                          href={h.proofUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-sky-400 hover:underline flex items-center gap-1 font-semibold"
                        >
                          Official Proof <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
