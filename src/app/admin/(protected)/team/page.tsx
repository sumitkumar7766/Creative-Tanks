"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { Plus, Trash2, Edit, Image as ImageIcon, X, Eye, EyeOff, ShieldCheck, CheckCircle2, XCircle, Clock, Loader2, Mail } from "lucide-react";

export default function AdminTeamPage() {
  const { showToast } = useToast();
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [reviewTarget, setReviewTarget] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [invitingMember, setInvitingMember] = useState<{ name: string; email: string } | null>(null);
  const [filterTab, setFilterTab] = useState<"all" | "pending" | "approved">("all");

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    designation: "",
    avatar: "/images/logo.png",
    bio: "",
    skillsText: "",
    linkedin: "",
    github: "",
    portfolioUrl: "",
    order: 0,
    isVisible: true,
  });

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/team?sort=order&limit=50");
      const json = await res.json();
      if (json.success) setTeam(json.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const openModal = (member?: any) => {
    if (member) {
      setEditing(member);
      setForm({
        name: member.name,
        username: member.username || "",
        email: member.email || "",
        designation: member.designation,
        avatar: member.avatar,
        bio: member.bio,
        skillsText: (member.skills || []).join(", "),
        linkedin: member.linkedin || "",
        github: member.github || "",
        portfolioUrl: member.portfolioUrl || "",
        order: member.order || 0,
        isVisible: member.isVisible ?? true,
      });
    } else {
      setEditing(null);
      setForm({
        name: "",
        username: "",
        email: "",
        designation: "",
        avatar: "/images/logo.png",
        bio: "",
        skillsText: "",
        linkedin: "",
        github: "",
        portfolioUrl: "",
        order: team.length + 1,
        isVisible: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      username: form.username,
      email: form.email,
      designation: form.designation,
      avatar: form.avatar || "/images/logo.png",
      bio: form.bio,
      skills: form.skillsText.split(",").map((s) => s.trim()).filter(Boolean),
      linkedin: form.linkedin,
      github: form.github,
      portfolioUrl: form.portfolioUrl,
      order: Number(form.order),
      isVisible: form.isVisible,
    };

    const url = editing ? `/api/admin/team/${editing._id}` : "/api/admin/team";
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (json.success) {
      showToast(editing ? "Team member updated!" : "Team member added!");
      setModalOpen(false);
      loadTeam();
    } else showToast(json.error || "Failed to save", "error");
  };

  const toggleVisible = async (member: any) => {
    const res = await fetch(`/api/admin/team/${member._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !member.isVisible }),
    });
    if ((await res.json()).success) {
      showToast("Visibility updated");
      loadTeam();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/team/${deleteTarget._id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      showToast("Team member removed");
      loadTeam();
    }
    setDeleteTarget(null);
  };

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  const isPendingReview = (m: any) =>
    m.profileReviewStatus === "pending" || (!m.profileReviewStatus && m.profileApproved === false);
  const pendingReviews = team.filter(isPendingReview);
  const approvedCount = team.filter((m) => m.profileReviewStatus === "approved").length;
  const filteredTeam =
    filterTab === "pending"
      ? pendingReviews
      : filterTab === "approved"
      ? team.filter((m) => m.profileReviewStatus === "approved")
      : team;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Team Management &amp; Profile Reviews</h1>
          <p className="text-xs text-[#8B96A5]">
            Review member profile submissions and approve them for `/team` and `/team/[username]`.
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      {/* Pending Profile Review Requests Banner */}
      {!loading && pendingReviews.length > 0 && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Clock className="w-4 h-4" />
              <span>
                {pendingReviews.length} Team Profile Review{" "}
                {pendingReviews.length === 1 ? "Request" : "Requests"} Waiting for Approval
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingReviews.map((m) => (
              <div
                key={m._id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#121720] border border-amber-500/25 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={m.avatar || "/images/logo.png"}
                    alt={m.name}
                    className="w-10 h-10 rounded-xl object-cover border border-[#242C38] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F5F7FA] truncate">{m.name}</div>
                    <div className="text-[11px] text-[#8B96A5] truncate">
                      {m.designation} {m.profileCompletion ? `· ${m.profileCompletion}% complete` : ""}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setReviewTarget(m);
                    setReviewNote(m.profileReviewNote || "");
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Review &amp; Approve
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterTab("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            filterTab === "all"
              ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
              : "bg-[#121720] text-[#8B96A5] border-[#242C38] hover:text-white"
          }`}
        >
          All Members ({team.length})
        </button>
        <button
          onClick={() => setFilterTab("pending")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            filterTab === "pending"
              ? "bg-amber-500 text-black border-amber-500"
              : "bg-[#121720] text-amber-300 border-amber-500/30 hover:bg-amber-500/10"
          }`}
        >
          Pending Reviews ({pendingReviews.length})
        </button>
        <button
          onClick={() => setFilterTab("approved")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            filterTab === "approved"
              ? "bg-emerald-500 text-white border-emerald-500"
              : "bg-[#121720] text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/10"
          }`}
        >
          Approved ({approvedCount})
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading team...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTeam.map((m) => (
            <div
              key={m._id}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <img
                    src={m.avatar}
                    alt={m.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-[#242C38]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <div className="text-sm font-bold text-[#F5F7FA] truncate">{m.name}</div>
                      {m.profileReviewStatus === "approved" && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px]">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Approved
                        </span>
                      )}
                      {(m.profileReviewStatus === "pending" || (!m.profileReviewStatus && m.profileApproved === false)) && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px]">
                          <Clock className="w-2.5 h-2.5" /> Review
                        </span>
                      )}
                      {m.profileReviewStatus === "rejected" && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px]">
                          <XCircle className="w-2.5 h-2.5" /> Rejected
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#FF6B2C] truncate">{m.designation}</div>
                    <div className="text-[10px] font-mono text-[#8B96A5]">
                      Order #{m.order} {m.profileCompletion ? `· ${m.profileCompletion}%` : ""}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#8B96A5] line-clamp-3">{m.bio}</p>
                <div className="flex flex-wrap gap-1">
                  {(m.skills || []).slice(0, 4).map((s: string) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-mono text-[#F5F7FA]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#242C38] flex items-center justify-between">
                <button
                  onClick={() => toggleVisible(m)}
                  className={`text-xs flex items-center gap-1 ${
                    m.isVisible ? "text-emerald-400" : "text-[#8B96A5]"
                  }`}
                >
                  {m.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{m.isVisible ? "Visible" : "Hidden"}</span>
                </button>
                <div className="flex gap-1.5 items-center">
                  <button
                    onClick={() => {
                      setReviewTarget(m);
                      setReviewNote(m.profileReviewNote || "");
                    }}
                    className="px-2 py-1 rounded-lg bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 text-[10px] font-bold inline-flex items-center gap-1"
                    title="Review & Approve Public Profile"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    Review Profile
                  </button>
                  {m.email && (
                    <button
                      disabled={Boolean(invitingMember)}
                      onClick={async () => {
                        setInvitingMember({ name: m.name, email: m.email });
                        try {
                          const res = await fetch("/api/admin/invitations", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ userType: "team", targetId: m._id }),
                          });
                          const j = await res.json();
                          if (j.success) {
                            navigator.clipboard?.writeText(j.data.activationUrl).catch(() => {});
                            showToast(
                              j.data.emailSent
                                ? `Invite emailed & URL copied! (${j.data.activationUrl})`
                                : `URL copied! ${j.message || ""}`
                            );
                            loadTeam();
                          } else showToast(j.error || "Invite failed", "error");
                        } catch {
                          showToast("Network error while sending invite", "error");
                        } finally {
                          setInvitingMember(null);
                        }
                      }}
                      className="px-2 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] text-[10px] font-bold disabled:opacity-50"
                      title="Send / Copy Workspace Invite"
                    >
                      {m.accountStatus === "active" ? "Active" : m.accountStatus === "invited" ? "Resend Invite" : "Invite"}
                    </button>
                  )}
                  <button
                    onClick={() => openModal(m)}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(m)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA]">
                {editing ? `Edit ${editing.name}` : "Add Team Member"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Role / Designation *"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className={inputCls}
              />
              <input
                type="email"
                placeholder="Workspace Email (for Team Login)"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Public Username (e.g. sumit)"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className={inputCls}
              />
              <div className="sm:col-span-2 flex gap-2">
                <input
                  required
                  placeholder="Profile Photo URL *"
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setMediaOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0 flex items-center gap-1"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Pick
                </button>
              </div>
              <input
                placeholder="LinkedIn URL"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="GitHub URL"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Portfolio URL"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                className={inputCls}
              />
              <input
                type="number"
                placeholder="Display Order"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
            <input
              placeholder="Skills (comma separated)"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              className={inputCls}
            />
            <textarea
              required
              rows={3}
              placeholder="Short biography *"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className={inputCls}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
                Save Member
              </button>
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        folder="creative-tanks/team"
        onSelect={(url) => setForm((f) => ({ ...f, avatar: url }))}
        onClose={() => setMediaOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Team Member?"
        description={`Delete "${deleteTarget?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {reviewTarget && (
        <div className="fixed inset-0 z-[96] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#242C38] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#F5F7FA]">
                  Review Public Profile: {reviewTarget.name}
                </h2>
                <p className="text-xs text-[#8B96A5] mt-0.5">
                  {reviewTarget.designation}
                  {reviewTarget.username ? ` · /team/${reviewTarget.username}` : ""}
                  {reviewTarget.location ? ` · ${reviewTarget.location}` : ""}
                </p>
              </div>
              <button
                onClick={() => setReviewTarget(null)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-[#8B96A5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[#E5E9F0]">
              <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                  Overview &amp; Bio
                </div>
                <p className="text-slate-300">{reviewTarget.bio || "No bio provided."}</p>
                <div className="flex flex-wrap gap-3 text-[11px] text-[#8B96A5] pt-1">
                  <span>Experience: {reviewTarget.experienceLevel || "—"}</span>
                  <span>Availability: {reviewTarget.availabilityLabel || "—"}</span>
                  <span>Specialization: {reviewTarget.specialization || "—"}</span>
                </div>
              </div>

              {(reviewTarget.skillItems?.length > 0 || reviewTarget.skills?.length > 0) && (
                <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                  <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                    Skills ({reviewTarget.skillItems?.length || reviewTarget.skills?.length || 0})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(reviewTarget.skillItems || []).map((s: any) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px]"
                      >
                        {s.name} ({s.proficiency}) [{s.visibility}]
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {reviewTarget.education?.length > 0 && (
                <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                  <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                    Education ({reviewTarget.education.length})
                  </div>
                  {reviewTarget.education.map((ed: any) => (
                    <div key={ed.id} className="border-b border-white/5 pb-2 last:border-none last:pb-0">
                      <div className="font-semibold text-white">
                        {ed.degree} — {ed.institution}
                      </div>
                      <div className="text-[11px] text-[#8B96A5]">
                        {ed.startYear}–{ed.graduationYear} · [{ed.visibility}]
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {reviewTarget.experience?.length > 0 && (
                <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                  <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                    Experience ({reviewTarget.experience.length})
                  </div>
                  {reviewTarget.experience.map((ex: any) => (
                    <div key={ex.id} className="border-b border-white/5 pb-2 last:border-none last:pb-0">
                      <div className="font-semibold text-white">
                        {ex.designation} @ {ex.company}
                      </div>
                      <div className="text-[11px] text-[#8B96A5]">
                        {ex.employmentType} · {ex.duration} · [{ex.visibility}]
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {reviewTarget.profileProjects?.length > 0 && (
                <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                  <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                    Portfolio Projects ({reviewTarget.profileProjects.length})
                  </div>
                  {reviewTarget.profileProjects.map((pr: any) => (
                    <div key={pr.id} className="border-b border-white/5 pb-2 last:border-none last:pb-0">
                      <div className="font-semibold text-white">
                        {pr.name} {pr.assignedRole ? `(${pr.assignedRole})` : ""}
                      </div>
                      <div className="text-[11px] text-slate-300">{pr.description}</div>
                      <div className="text-[10px] text-[#8B96A5] mt-0.5">Visibility: {pr.visibility}</div>
                    </div>
                  ))}
                </div>
              )}

              {reviewTarget.profileAchievements?.length > 0 && (
                <div className="rounded-xl bg-[#0D1016] border border-[#242C38] p-4 space-y-2">
                  <div className="font-semibold text-[#FF6B2C] uppercase tracking-wider text-[10px]">
                    Achievements ({reviewTarget.profileAchievements.length})
                  </div>
                  {reviewTarget.profileAchievements.map((ac: any) => (
                    <div key={ac.id} className="border-b border-white/5 pb-2 last:border-none last:pb-0">
                      <div className="font-semibold text-white">
                        {ac.title} {ac.rank ? `— ${ac.rank}` : ""}
                      </div>
                      <div className="text-[11px] text-[#8B96A5]">
                        {ac.eventName} · {ac.year} · [{ac.visibility}]
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-[11px] text-[#8B96A5] mb-1">
                  Admin Review Note (sent to team member if rejected)
                </label>
                <input
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Optional approval note or rejection reason..."
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-[#242C38]">
              <button
                type="button"
                disabled={reviewSubmitting}
                onClick={async () => {
                  setReviewSubmitting(true);
                  try {
                    const res = await fetch(`/api/admin/team/${reviewTarget._id}/review`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ decision: "reject", note: reviewNote }),
                    });
                    const j = await res.json();
                    if (!res.ok || !j.success) throw new Error(j.error || "Reject failed");
                    showToast("Profile rejected and member notified.");
                    setReviewTarget(null);
                    loadTeam();
                  } catch (err: any) {
                    showToast(err.message || "Failed", "error");
                  } finally {
                    setReviewSubmitting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 text-xs font-bold disabled:opacity-50"
              >
                Reject with Reason
              </button>
              <button
                type="button"
                disabled={reviewSubmitting}
                onClick={async () => {
                  setReviewSubmitting(true);
                  try {
                    const res = await fetch(`/api/admin/team/${reviewTarget._id}/review`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ decision: "approve_all", note: reviewNote }),
                    });
                    const j = await res.json();
                    if (!res.ok || !j.success) throw new Error(j.error || "Approval failed");
                    showToast("Public profile approved & published!");
                    setReviewTarget(null);
                    loadTeam();
                  } catch (err: any) {
                    showToast(err.message || "Failed", "error");
                  } finally {
                    setReviewSubmitting(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 text-xs font-bold disabled:opacity-50"
              >
                Approve &amp; Publish Public Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {invitingMember && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#121720] border border-[#242C38] p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 flex items-center justify-center mx-auto relative">
              <Mail className="w-5 h-5 text-[#FF6B2C]" />
              <Loader2 className="w-10 h-10 text-[#FF6B2C]/60 animate-spin absolute" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black text-[#F5F7FA]">
                Sending Invitation Email...
              </h3>
              <p className="text-xs text-[#8B96A5]">
                Delivering workspace invite to{" "}
                <span className="text-white font-semibold">{invitingMember.name}</span> (
                {invitingMember.email})
              </p>
            </div>
            <p className="text-[11px] text-[#64748B]">
              Please wait while the email is being sent.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
