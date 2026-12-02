"use client";

import React, { useState } from "react";
import { UserPlus, Crown, Shield, Trash2, CheckCircle2, Clock } from "lucide-react";
import { WorkspaceMode } from "./event-types";

export function EventTeamTab({
  mode,
  eventId,
  memberships,
  availableMembers,
  onReload,
  onFeedback,
}: {
  mode: WorkspaceMode;
  eventId: string;
  memberships: any[];
  availableMembers: any[];
  onReload: () => Promise<void>;
  onFeedback: (msg: string, isErr?: boolean) => void;
}) {
  const [memberId, setMemberId] = useState("");
  const [role, setRole] = useState("Full Stack Developer");
  const [responsibilities, setResponsibilities] = useState("");
  const [isTeamLeader, setIsTeamLeader] = useState(false);
  const [isCoordinator, setIsCoordinator] = useState(false);
  const [initialStatus, setInitialStatus] = useState<"Active" | "Invited">("Active");
  const [canAssignTasks, setCanAssignTasks] = useState(false);
  const [showHistorical, setShowHistorical] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const visibleMembers = memberships.filter((m) =>
    showHistorical ? true : m.status !== "Removed"
  );

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!memberId) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/events/${eventId}/team`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId,
          role,
          responsibilities,
          isTeamLeader,
          isCoordinator,
          status: initialStatus,
          permissions: {
            canCreateTasks: true,
            canAssignTasks: canAssignTasks || isTeamLeader || isCoordinator,
            canApproveTasks: isTeamLeader || isCoordinator,
            canUploadDocs: true,
            canManageProject: isTeamLeader,
            canPostAnnouncements: isTeamLeader || isCoordinator,
            canUpdateSubmissions: isCoordinator,
          },
        }),
      });
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.error || "Failed to add member");
      onFeedback("Event team member added!");
      setMemberId("");
      setResponsibilities("");
      setIsTeamLeader(false);
      setIsCoordinator(false);
      await onReload();
    } catch (err: any) {
      onFeedback(err.message, true);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateMember(membershipId: string, patch: Record<string, any>) {
    const res = await fetch(`/api/admin/events/${eventId}/team`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membershipId, ...patch }),
    });
    const j = await res.json();
    if (res.ok && j.success) {
      onFeedback("Updated member permissions/role");
      await onReload();
    } else {
      onFeedback(j.error || "Update failed", true);
    }
  }

  async function removeMember(membershipId: string) {
    const res = await fetch(`/api/admin/events/${eventId}/team?membershipId=${membershipId}`, {
      method: "DELETE",
    });
    const j = await res.json();
    if (res.ok && j.success) {
      onFeedback("Member removed from active team (history preserved).");
      await onReload();
    }
  }

  return (
    <div className="space-y-6">
      {mode === "admin" && (
        <form
          onSubmit={addMember}
          className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4 text-xs"
        >
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#FF6B2C]" /> Add Registered Team Member to This Event
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              required
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              <option value="">Select Registered Member...</option>
              {availableMembers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.designation || "Member"})
                </option>
              ))}
            </select>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Event Role (e.g. AI/ML Developer)"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <select
              value={initialStatus}
              onChange={(e) => setInitialStatus(e.target.value as any)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              <option value="Active">Active Immediately</option>
              <option value="Invited">Send Invitation (Pending Accept)</option>
            </select>
            <input
              value={responsibilities}
              onChange={(e) => setResponsibilities(e.target.value)}
              placeholder="Key responsibilities..."
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-slate-300">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTeamLeader}
                  onChange={(e) => setIsTeamLeader(e.target.checked)}
                />
                Team Leader
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCoordinator}
                  onChange={(e) => setIsCoordinator(e.target.checked)}
                />
                Project Coordinator
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canAssignTasks}
                  onChange={(e) => setCanAssignTasks(e.target.checked)}
                />
                Allow Assigning Tasks to Peers
              </label>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
            >
              {submitting ? "Adding..." : "Add to Event Team"}
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm font-bold text-white">
          Event Team Roster ({visibleMembers.length})
        </div>
        {mode === "admin" && (
          <button
            type="button"
            onClick={() => setShowHistorical(!showHistorical)}
            className="text-xs text-slate-400 hover:text-white"
          >
            {showHistorical ? "Hide Removed History" : "Show Historical/Removed Members"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleMembers.map((m) => (
          <div
            key={m._id}
            className="rounded-2xl border border-white/10 bg-[#121720] p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={m.memberAvatar || "/images/logo.png"}
                  alt={m.memberName}
                  className="h-12 w-12 rounded-xl object-cover border border-white/10"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">{m.memberName}</span>
                    {m.isTeamLeader && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 border border-amber-500/30">
                        <Crown className="w-3 h-3" /> Leader
                      </span>
                    )}
                    {m.isCoordinator && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300 border border-sky-500/30">
                        <Shield className="w-3 h-3" /> Coordinator
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#FF6B2C] font-medium">{m.role}</div>
                  {m.responsibilities && (
                    <div className="text-[11px] text-slate-400 mt-0.5">{m.responsibilities}</div>
                  )}
                </div>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                  m.status === "Active" || m.status === "Completed"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : m.status === "Invited"
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-slate-700 text-slate-300"
                }`}
              >
                {m.status}
              </span>
            </div>

            {m.memberSkills?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {m.memberSkills.slice(0, 5).map((s: string) => (
                  <span key={s} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300">
                    {s}
                  </span>
                ))}
              </div>
            )}

            {mode === "admin" && m.status !== "Removed" && (
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-3 text-slate-300">
                  <button
                    type="button"
                    onClick={() => updateMember(m._id, { isTeamLeader: !m.isTeamLeader })}
                    className="hover:text-amber-300"
                  >
                    {m.isTeamLeader ? "Unset Leader" : "Make Leader"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateMember(m._id, {
                        permissions: {
                          ...m.permissions,
                          canAssignTasks: !m.permissions?.canAssignTasks,
                        },
                      })
                    }
                    className="hover:text-[#FF6B2C]"
                  >
                    {m.permissions?.canAssignTasks ? "Revoke Peer Assign" : "Allow Peer Assign"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeMember(m._id)}
                  className="text-rose-400 hover:text-rose-300 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
