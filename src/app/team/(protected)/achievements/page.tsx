"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  ExternalLink,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
} from "lucide-react";
import AchievementCardStudio, {
  CardSourceOption,
} from "@/components/shared/AchievementCardStudio";
import { CreateShareCardButton } from "@/components/shared/SocialAchievementCardModal";
import { uploadEventAsset } from "@/components/events/event-types";

const CATEGORIES = [
  { value: "winner", label: "Winner" },
  { value: "grand_finalist", label: "Grand Finalist" },
  { value: "runner_up", label: "Runner Up" },
  { value: "top_rank", label: "Top Rank" },
  { value: "innovation_award", label: "Innovation Award" },
  { value: "hackathon", label: "Hackathon" },
  { value: "coding_competition", label: "Coding Competition" },
  { value: "certification", label: "Certification" },
  { value: "open_source", label: "Open Source" },
  { value: "research", label: "Research" },
  { value: "award", label: "Award" },
];

const INITIAL_FORM = {
  title: "",
  eventName: "",
  organizer: "",
  position: "Winner",
  category: "hackathon",
  year: String(new Date().getFullYear()),
  prizeAmount: "",
  technologies: "",
  certificateImage: "",
  proofUrl: "",
  description: "",
  verificationStatus: "submitted",
};

export default function TeamAchievementsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [memberName, setMemberName] = useState("Team Member");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCert, setUploadingCert] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "verified" | "submitted" | "rejected">("all");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  async function load() {
    setLoading(true);
    try {
      const [achRes, profRes] = await Promise.all([
        fetch("/api/team/achievements", { cache: "no-store" }),
        fetch("/api/team/profile", { cache: "no-store" }),
      ]);
      const achData = await achRes.json();
      const profData = await profRes.json();
      if (achRes.ok && achData.success) {
        setItems(achData.data || []);
      } else {
        setFeedback({ type: "error", text: achData.error || "Failed to load achievements." });
      }
      if (profRes.ok && profData.success && profData.data) {
        setProfile(profData.data);
        if (profData.data.name) setMemberName(profData.data.name);
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while loading achievements." });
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
      const url = await uploadEventAsset(file, "team", "creative-tanks/achievements");
      setForm((prev) => ({ ...prev, certificateImage: url }));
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
      const payload = {
        ...form,
        year: Number(form.year) || new Date().getFullYear(),
        technologies: form.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/team/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.error || "Submission failed." });
        return;
      }
      setForm(INITIAL_FORM);
      setFeedback({
        type: "success",
        text: "Achievement submitted for Admin verification.",
      });
      await load();
    } catch {
      setFeedback({ type: "error", text: "Network error while submitting achievement." });
    } finally {
      setSubmitting(false);
    }
  }

  const verifiedSources: CardSourceOption[] = useMemo(
    () =>
      items
        .filter((a) => a.verificationStatus === "verified" || a.verificationStatus === "public")
        .map((a) => ({
          id: a._id,
          cardType: a.category === "winner" ? "hackathon_winner" : "achievement",
          title: a.title,
          subtitle: a.eventName || a.organizer,
          eventOrOrg: a.organizer,
          positionOrRole: a.position,
          projectTitle: a.linkedProject,
          dateLabel: String(a.year || new Date().getFullYear()),
          technologies: a.technologies || [],
        })),
    [items]
  );

  const filtered = useMemo(() => {
    return items.filter((a) => {
      const status = a.verificationStatus === "public" ? "verified" : a.verificationStatus;
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${a.title} ${a.eventName || ""} ${a.organizer} ${a.position || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <Award className="w-6 h-6 text-[#FF6B2C]" /> Achievements & Shareable Cards
        </h1>
        <p className="text-xs text-[#8B96A5] mt-1">
          Submit verified wins and certifications, and generate shareable Creative Tanks social cards.
        </p>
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

      <AchievementCardStudio memberName={memberName} sources={verifiedSources} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3"
        >
          <h2 className="font-bold text-sm text-white">Submit Achievement</h2>
          <input
            required
            placeholder="Title * (e.g., Smart India Hackathon Winner)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <input
            placeholder="Event Name (optional)"
            value={form.eventName}
            onChange={(e) => setForm({ ...form, eventName: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <input
            required
            placeholder="Organizer *"
            value={form.organizer}
            onChange={(e) => setForm({ ...form, organizer: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Position / Rank"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            />
            <input
              type="number"
              min={2018}
              max={2035}
              placeholder="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              placeholder="Prize Amount (optional)"
              value={form.prizeAmount}
              onChange={(e) => setForm({ ...form, prizeAmount: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
            />
          </div>

          <input
            placeholder="Technologies (comma separated)"
            value={form.technologies}
            onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />

          <div className="flex gap-2">
            <input
              placeholder="Certificate Image URL"
              value={form.certificateImage}
              onChange={(e) => setForm({ ...form, certificateImage: e.target.value })}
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

          <input
            placeholder="Proof URL"
            value={form.proofUrl}
            onChange={(e) => setForm({ ...form, proofUrl: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <textarea
            rows={2}
            placeholder="Problem & Solution Summary"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
          <button
            type="submit"
            disabled={submitting || uploadingCert}
            className="w-full py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF7F47] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {submitting ? "Submitting..." : "Submit for Verification"}
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "verified", "submitted", "rejected"] as const).map((status) => (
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
                  {status}
                </button>
              ))}
            </div>
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search achievements..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse space-y-2"
                >
                  <div className="h-4 w-1/3 bg-[#1E2633] rounded" />
                  <div className="h-3 w-1/2 bg-[#1E2633] rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-2">
              <Award className="w-8 h-8 text-[#FF6B2C] mx-auto" />
              <h3 className="text-sm font-bold text-white">
                {items.length === 0 ? "No achievements recorded yet" : "No matching achievements"}
              </h3>
              <p className="text-xs text-[#8B96A5] max-w-md mx-auto">
                {items.length === 0
                  ? "Submit an award, certification, or competition milestone on the left to unlock verified cards and public portfolio badges."
                  : "Try clearing the search query or switching status filter."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((a) => (
                <div
                  key={a._id}
                  className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-start gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-white">{a.title}</div>
                    <div className="text-xs text-[#8B96A5]">
                      {a.organizer} • <span className="text-white">{a.position}</span> ({a.year})
                      {a.prizeAmount ? ` • ${a.prizeAmount}` : ""}
                    </div>
                    {a.description && (
                      <p className="text-xs text-[#9CA3AF] pt-1">{a.description}</p>
                    )}
                    {(a.certificateImage || a.proofUrl) && (
                      <div className="flex gap-3 pt-1">
                        {a.certificateImage && (
                          <a
                            href={a.certificateImage}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-[#FF6B2C] hover:underline flex items-center gap-1"
                          >
                            Certificate <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {a.proofUrl && (
                          <a
                            href={a.proofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-sky-400 hover:underline flex items-center gap-1"
                          >
                            Proof <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-bold capitalize ${
                        a.verificationStatus === "verified" || a.verificationStatus === "public"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : a.verificationStatus === "rejected"
                          ? "bg-red-500/15 text-red-400"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {a.verificationStatus}
                    </span>
                    <CreateShareCardButton
                      label="Create Share Card"
                      achievement={{
                        id: a._id,
                        title: a.title,
                        eventName: a.eventName,
                        organizer: a.organizer,
                        position: a.position,
                        prizeAmount: a.prizeAmount,
                        year: a.year,
                        category: a.category,
                        description: a.description,
                        technologies: a.technologies,
                        shareUrl: a.slug
                          ? `/achievements/${a.slug}`
                          : profile?.username
                          ? `/team/${profile.username}`
                          : "/achievements",
                        members: (() => {
                          const raw = Array.from(
                            new Set([a.teamLeader, ...(a.teamMembers || []), memberName].filter(Boolean))
                          );
                          return raw.map((name: string) => {
                            const isMe =
                              profile &&
                              name.trim().toLowerCase() === String(profile.name || "").trim().toLowerCase();
                            return {
                              name,
                              id: isMe ? profile._id : undefined,
                              username: isMe ? profile.username : undefined,
                              designation: isMe ? profile.designation : undefined,
                              avatar: isMe ? profile.avatar : undefined,
                              profileUrl: isMe && profile.username ? `/team/${profile.username}` : undefined,
                              isLeader: name === a.teamLeader,
                            };
                          });
                        })(),
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
