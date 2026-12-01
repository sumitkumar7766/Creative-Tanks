"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { Plus, Trash2, Edit, Image as ImageIcon, X, Eye, EyeOff } from "lucide-react";

export default function AdminTeamPage() {
  const { showToast } = useToast();
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Team Management</h1>
          <p className="text-xs text-[#8B96A5]">
            Manage team profiles displayed on the `/about` page without exposing private info.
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

      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading team...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {team.map((m) => (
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
                    <div className="text-sm font-bold text-[#F5F7FA] truncate">{m.name}</div>
                    <div className="text-xs text-[#FF6B2C] truncate">{m.designation}</div>
                    <div className="text-[10px] font-mono text-[#8B96A5]">Order #{m.order}</div>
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
                  {m.email && (
                    <button
                      onClick={async () => {
                        const res = await fetch("/api/admin/invitations", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ userType: "team", targetId: m._id }),
                        });
                        const j = await res.json();
                        if (j.success) {
                          navigator.clipboard?.writeText(j.data.activationUrl).catch(() => {});
                          showToast(`Invite ready & copied! (${j.data.accountStatus})`);
                          loadTeam();
                        } else showToast(j.error || "Invite failed", "error");
                      }}
                      className="px-2 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] text-[10px] font-bold"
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
    </div>
  );
}
