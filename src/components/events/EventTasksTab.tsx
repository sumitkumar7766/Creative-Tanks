"use client";

import React, { useState } from "react";
import {
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  MessageSquare,
  Trash2,
  Send,
  Timer,
  ShieldCheck,
} from "lucide-react";
import {
  EVENT_TASK_PRIORITIES,
  EVENT_TASK_STATUSES,
  WorkspaceMode,
  fmtDate,
} from "./event-types";
import AppreciationBox from "./AppreciationBox";

export function EventTasksTab({
  mode,
  event,
  eventId,
  tasks,
  memberships,
  myMembership,
  onlyMine = false,
  onReload,
  onFeedback,
}: {
  mode: WorkspaceMode;
  event: any;
  eventId: string;
  tasks: any[];
  memberships: any[];
  myMembership?: any;
  onlyMine?: boolean;
  onReload: () => Promise<void>;
  onFeedback: (msg: string, isErr?: boolean) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Development");
  const [priority, setPriority] = useState("Normal");
  const [weight, setWeight] = useState("2");
  const [dueDate, setDueDate] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("4");
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const [commentText, setCommentText] = useState<Record<string, string>>({});
  const [hoursInput, setHoursInput] = useState<Record<string, string>>({});
  const [progressDraft, setProgressDraft] = useState<Record<string, number>>({});
  const [blockerDraft, setBlockerDraft] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState("all");

  const activeMembers = memberships.filter((m) =>
    ["Accepted", "Active", "Completed"].includes(m.status)
  );

  const canCreate =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    (event.permissionsConfig?.allowMemberTaskCreation && myMembership?.permissions?.canCreateTasks);

  const canAssignOthers =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    (event.permissionsConfig?.allowPeerTaskAssignment && myMembership?.permissions?.canAssignTasks);

  const canReview =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    Boolean(myMembership?.permissions?.canApproveTasks);

  const endpoint =
    mode === "admin"
      ? `/api/admin/events/${eventId}/tasks`
      : `/api/team/events/${eventId}/tasks`;

  const visibleTasks = tasks
    .filter((t) =>
      onlyMine && myMembership ? (t.assignedTo || []).includes(myMembership.memberId) : true
    )
    .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter));

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const payload: any = {
        title,
        description,
        category,
        priority,
        weight: Number(weight) || 1,
        dueDate: dueDate || undefined,
        estimatedHours: Number(estimatedHours) || 0,
      };
      if (canAssignOthers) {
        payload.assignedTo = assignedIds;
      } else if (myMembership) {
        payload.assignedTo = [myMembership.memberId];
      }
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.error || "Failed to create task");
      onFeedback("Task created!");
      setTitle("");
      setDescription("");
      setAssignedIds([]);
      await onReload();
    } catch (err: any) {
      onFeedback(err.message, true);
    } finally {
      setCreating(false);
    }
  }

  async function patchTask(taskId: string, body: Record<string, any>) {
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, ...body }),
    });
    const j = await res.json();
    if (!res.ok || !j.success) {
      onFeedback(j.error || "Failed to update task", true);
      return;
    }
    onFeedback("Task updated");
    await onReload();
  }

  return (
    <div className="space-y-6">
      {canCreate && (
        <form
          onSubmit={handleCreateTask}
          className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4 text-xs"
        >
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#FF6B2C]" /> Create Event Task
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task Title *"
              className="md:col-span-2 rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              <option value="Development">Development</option>
              <option value="Research">Research</option>
              <option value="UI/UX">UI/UX</option>
              <option value="Presentation / PPT">Presentation / PPT</option>
              <option value="Documentation">Documentation</option>
              <option value="Submission">Submission</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              {EVENT_TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              type="number"
              min={1}
              max={10}
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Weight (1-10)"
              title="Task weight in event progress"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              type="number"
              min={0}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
              placeholder="Est. hours"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Task details / requirements..."
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
          </div>

          {canAssignOthers && activeMembers.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-400">Assign to Event Participants:</div>
              <div className="flex flex-wrap gap-2">
                {activeMembers.map((m) => {
                  const selected = assignedIds.includes(m.memberId);
                  return (
                    <button
                      type="button"
                      key={m.memberId}
                      onClick={() =>
                        setAssignedIds((prev) =>
                          selected ? prev.filter((id) => id !== m.memberId) : [...prev, m.memberId]
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg border text-[11px] transition ${
                        selected
                          ? "bg-[#FF6B2C]/20 border-[#FF6B2C] text-white"
                          : "bg-[#08090D] border-white/10 text-slate-300"
                      }`}
                    >
                      {m.memberName} ({m.role})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
            >
              {creating ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["all", ...EVENT_TASK_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                statusFilter === st
                  ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                  : "bg-[#121720] text-slate-300 border-white/10"
              }`}
            >
              {st === "all" ? `All (${visibleTasks.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {visibleTasks.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#121720] p-8 text-center text-xs text-slate-400">
            No tasks matching this filter.
          </div>
        ) : (
          visibleTasks.map((t) => {
            const isMine = myMembership && (t.assignedTo || []).includes(myMembership.memberId);
            const canEditThis =
              mode === "admin" ||
              isMine ||
              myMembership?.isTeamLeader ||
              myMembership?.isCoordinator ||
              myMembership?.permissions?.canEditAllTasks;

            return (
              <div
                key={t._id}
                className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{t.title}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300">
                        {t.category} · Weight {t.weight || 1}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          t.priority === "Urgent"
                            ? "bg-rose-500/20 text-rose-300"
                            : t.priority === "High"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-700 text-slate-200"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                    {t.description && <p className="text-xs text-slate-300">{t.description}</p>}
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400 pt-1">
                      <span>Assigned: {(t.assignedNames || []).join(", ") || "Unassigned"}</span>
                      <span>Due: {fmtDate(t.dueDate)}</span>
                      <span>Hours: {t.actualHours || 0}/{t.estimatedHours || 0}h</span>
                      <span>Created by: {t.createdByName}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canEditThis ? (
                      <select
                        value={t.status}
                        onChange={(e) => patchTask(t._id, { status: e.target.value })}
                        className="rounded-lg bg-[#08090D] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                      >
                        {EVENT_TASK_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-white/5 text-xs text-white">
                        {t.status}
                      </span>
                    )}

                    {canReview && t.status === "Under Review" && (
                      <>
                        <button
                          type="button"
                          onClick={() => patchTask(t._id, { reviewDecision: "approve" })}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            patchTask(t._id, {
                              reviewDecision: "revision",
                              reviewNote: "Please refine deliverables",
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold"
                        >
                          Request Revision
                        </button>
                      </>
                    )}

                    {mode === "admin" && (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`${endpoint}?taskId=${t._id}`, { method: "DELETE" });
                          await onReload();
                        }}
                        className="p-1.5 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress bar + Hours log */}
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex-1 min-w-[180px] flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 w-20">
                      Progress: {progressDraft[t._id] ?? t.progress}%
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      disabled={!canEditThis}
                      value={progressDraft[t._id] ?? t.progress}
                      onChange={(e) =>
                        setProgressDraft((prev) => ({
                          ...prev,
                          [t._id]: Number(e.target.value),
                        }))
                      }
                      onMouseUp={() => {
                        const val = progressDraft[t._id];
                        if (typeof val === "number" && val !== t.progress) {
                          patchTask(t._id, { progress: val });
                        }
                      }}
                      onTouchEnd={() => {
                        const val = progressDraft[t._id];
                        if (typeof val === "number" && val !== t.progress) {
                          patchTask(t._id, { progress: val });
                        }
                      }}
                      onKeyUp={() => {
                        const val = progressDraft[t._id];
                        if (typeof val === "number" && val !== t.progress) {
                          patchTask(t._id, { progress: val });
                        }
                      }}
                      className="flex-1 accent-[#FF6B2C]"
                    />
                  </div>
                  {canEditThis && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        placeholder="Blocker / help note..."
                        value={blockerDraft[t._id] ?? t.blockerReason ?? ""}
                        onChange={(e) =>
                          setBlockerDraft((prev) => ({ ...prev, [t._id]: e.target.value }))
                        }
                        className="w-40 rounded-lg bg-[#08090D] border border-white/10 px-2 py-1 text-[11px] text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          patchTask(t._id, {
                            helpRequested: !t.helpRequested,
                            blockerReason: blockerDraft[t._id] ?? t.blockerReason ?? "",
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                          t.helpRequested
                            ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                            : "bg-white/5 border-white/10 text-slate-300 hover:text-white"
                        }`}
                      >
                        {t.helpRequested ? "Help Flagged" : "Need Help"}
                      </button>
                    </div>
                  )}
                  {canEditThis && mode === "team" && (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        placeholder="Hrs"
                        value={hoursInput[t._id] || ""}
                        onChange={(e) => setHoursInput({ ...hoursInput, [t._id]: e.target.value })}
                        className="w-16 rounded-lg bg-[#08090D] border border-white/10 px-2 py-1 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const h = Number(hoursInput[t._id]);
                          if (!h) return;
                          patchTask(t._id, { logHours: { hours: h, summary: "Work logged" } });
                          setHoursInput({ ...hoursInput, [t._id]: "" });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[11px] inline-flex items-center gap-1"
                      >
                        <Timer className="w-3 h-3" /> Log Hours
                      </button>
                    </div>
                  )}
                </div>

                <AppreciationBox
                  appreciations={t.appreciations || []}
                  canAppreciate={
                    mode === "admin" ||
                    Boolean(myMembership?.isTeamLeader) ||
                    Boolean(myMembership?.isCoordinator)
                  }
                  onSend={async (emoji, message) => {
                    await patchTask(t._id, { appreciation: { emoji, message } });
                  }}
                />

                {/* Comments */}
                <div className="pt-3 border-t border-white/10 space-y-2">
                  {(t.comments || []).slice(-3).map((c: any) => (
                    <div key={c.id} className="text-[11px] text-slate-300 bg-[#08090D] rounded-lg px-3 py-1.5">
                      <span className="font-semibold text-[#FF6B2C]">{c.authorName}: </span>
                      {c.message}
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      value={commentText[t._id] || ""}
                      onChange={(e) => setCommentText({ ...commentText, [t._id]: e.target.value })}
                      placeholder="Write a task comment..."
                      className="flex-1 rounded-lg bg-[#08090D] border border-white/10 px-3 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const msg = commentText[t._id]?.trim();
                        if (!msg) return;
                        patchTask(t._id, { addComment: msg });
                        setCommentText({ ...commentText, [t._id]: "" });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#FF6B2C] text-white text-xs inline-flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" /> Comment
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
