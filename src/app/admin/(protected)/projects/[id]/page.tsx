"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import { ArrowLeft, Eye, AlertTriangle, CheckCircle2, Plus, Trash2 } from "lucide-react";

const AGENCY_PROJECT_STATUSES = [
  "Project Initiated",
  "Requirements Gathering",
  "Planning",
  "UI/UX Design",
  "Design Review",
  "Development",
  "Frontend Development",
  "Backend Development",
  "Integration",
  "Testing",
  "Quality Assurance",
  "Client Review",
  "Revision",
  "Deployment",
  "Final Delivery",
  "Delivered — Awaiting Client Review",
  "Completed",
  "On Hold",
  "Cancelled",
] as const;

const TABS = [
  "Overview",
  "Tasks",
  "Milestones",
  "Team",
  "Progress",
  "Daily Reports",
  "Client Feedback",
  "Files",
  "Activity",
  "Settings",
] as const;

export default function AdminProjectControlRoomPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [viewAsClient, setViewAsClient] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "Normal",
    dueDate: "",
    assignedTo: [] as string[],
    clientVisible: false,
  });
  const [newMilestone, setNewMilestone] = useState({
    name: "",
    description: "",
    weight: 20,
    dueDate: "",
    requiresClientApproval: true,
    clientVisible: true,
  });
  const [newFile, setNewFile] = useState({
    name: "",
    url: "",
    category: "Deliverables",
    visibility: "client_visible",
    version: "v1.0",
  });
  const [newRisk, setNewRisk] = useState({
    title: "",
    description: "",
    category: "Technical",
    severity: "Medium",
    mitigation: "",
    visibility: "internal",
  });
  const [teamPick, setTeamPick] = useState({ memberId: "", role: "Full-Stack Developer", responsibility: "", clientVisible: true });
  const [progressOverride, setProgressOverride] = useState({ progressMode: "milestone_weighted", manualProgressAdjustment: 0, manualProgressReason: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/projects/${id}/control`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setProgressOverride({
          progressMode: json.data.project.progressMode || "milestone_weighted",
          manualProgressAdjustment: json.data.project.manualProgressAdjustment ?? json.data.project.calculatedProgress ?? 0,
          manualProgressReason: json.data.project.manualProgressReason || "",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const patchProject = async (patch: Record<string, any>) => {
    const res = await fetch(`/api/admin/projects/${id}/control`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const j = await res.json();
    if (j.success) {
      showToast("Project updated");
      load();
    } else showToast(j.error || "Update failed", "error");
  };

  if (loading) return <div className="p-8 text-xs text-[#8B96A5]">Loading Project Control Room...</div>;
  if (!data?.project) return <div className="p-8 text-xs text-red-400">Project not found.</div>;

  const { project, clients, teamMembers, milestones, tasks, dailyReports, feedback, changeRequests, risks, files, activities, clientPreview } = data;
  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/projects" className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="text-[10px] font-mono uppercase text-[#FF6B2C]">
              Control Room • {project.agencyStatus} • {project.calculatedProgress ?? 0}%
            </div>
            <h1 className="text-xl font-black">{project.title}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewAsClient(!viewAsClient)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
              viewAsClient ? "bg-[#FF6B2C] text-white border-[#FF6B2C]" : "bg-[#121720] border-[#242C38] text-[#8B96A5]"
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> {viewAsClient ? "Exit View as Client" : "View as Client"}
          </button>
          <Link
            href={`/admin/projects/${id}/edit`}
            className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold text-white"
          >
            Edit Portfolio Details
          </Link>
        </div>
      </div>

      {/* View as Client Preview Panel */}
      {viewAsClient ? (
        <div className="p-6 rounded-2xl bg-[#121720] border-2 border-[#FF6B2C] space-y-4">
          <div className="text-xs font-black uppercase text-[#FF6B2C]">
            Client Portal Live Preview (Strictly Sanitized — No Internal Notes/Budgets/Private Tasks)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#0D1016] border border-[#242C38]">
              <div className="text-[#8B96A5]">Visible Progress</div>
              <div className="text-2xl font-black text-[#FF6B2C]">{clientPreview.project?.calculatedProgress ?? 0}%</div>
              <div className="text-[11px] text-[#8B96A5]">{clientPreview.project?.progressBasis}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1016] border border-[#242C38]">
              <div className="text-[#8B96A5]">Client-Visible Milestones</div>
              <div className="text-2xl font-black">{clientPreview.milestones.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#0D1016] border border-[#242C38]">
              <div className="text-[#8B96A5]">Client-Visible Deliverables</div>
              <div className="text-2xl font-black">{clientPreview.files.length}</div>
            </div>
          </div>
          <div className="text-xs text-[#8B96A5]">
            Visible Updates: {clientPreview.updates.length} • Visible Team Members:{" "}
            {clientPreview.project?.teamAssignments?.map((m: any) => m.memberName).join(", ") || "None"}
          </div>
        </div>
      ) : (
        <>
          {/* 10 Control Room Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#242C38] pb-3">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  tab === t ? "bg-[#FF6B2C] text-white" : "bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* 1. OVERVIEW */}
          {tab === "Overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 text-xs">
                <div className="text-[#8B96A5]">Calculated Progress</div>
                <div className="text-3xl font-black text-[#FF6B2C]">{project.calculatedProgress ?? 0}%</div>
                <div className="text-[#8B96A5]">{project.progressBasis}</div>
                <div className="pt-2 border-t border-[#242C38]">
                  Client: <strong>{project.clientName || "Unassigned"}</strong>
                  <br />
                  PM: <strong>{project.projectManagerName || "Unassigned"}</strong>
                  <br />
                  Private Budget: <strong>{project.budgetPrivate ? `₹${project.budgetPrivate.toLocaleString("en-IN")}` : "Not set"}</strong>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 text-xs">
                <div className="font-bold text-white">Task & Milestone Summary</div>
                <div>Milestones: <strong>{milestones.length}</strong> ({milestones.filter((m: any) => ["Completed", "Approved"].includes(m.status)).length} done)</div>
                <div>Tasks: <strong>{tasks.length}</strong> ({tasks.filter((t: any) => t.status === "Completed").length} completed)</div>
                <div>Daily Reports Pending: <strong>{dailyReports.filter((r: any) => r.reviewStatus === "submitted").length}</strong></div>
                <div>Open Risks: <strong className="text-amber-400">{risks.filter((r: any) => r.status !== "Resolved").length}</strong></div>
                {(!project.teamAssignments || project.teamAssignments.length === 0) && (
                  <div className="p-2 rounded bg-amber-500/10 text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> No team assigned yet
                  </div>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 text-xs">
                <div className="font-bold text-white">Quick Status Control</div>
                <select
                  value={project.agencyStatus}
                  onChange={(e) => patchProject({ agencyStatus: e.target.value })}
                  className={inputCls}
                >
                  {AGENCY_PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  onClick={() => patchProject({ agencyStatus: "Delivered — Awaiting Client Review", reviewEligible: true })}
                  className="w-full py-2 rounded-xl bg-emerald-600 text-white font-bold mt-2 inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark Delivered — Request Client Review
                </button>
              </div>
            </div>
          )}

          {/* 2. TASKS */}
          {tab === "Tasks" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const r = await fetch("/api/admin/tasks", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...newTask, projectId: id }),
                  });
                  if ((await r.json()).success) {
                    showToast("Task created");
                    setNewTask({ title: "", description: "", priority: "Normal", dueDate: "", assignedTo: [], clientVisible: false });
                    load();
                  }
                }}
                className="lg:col-span-4 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit"
              >
                <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#FF6B2C]" /> Create Task</div>
                <input required placeholder="Task Title *" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className={inputCls} />
                <textarea rows={2} placeholder="Description" value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} className={inputCls} />
                <select value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })} className={inputCls}>
                  {["Low", "Normal", "High", "Urgent"].map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
                <input type="date" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} className={inputCls} />
                <div className="space-y-1">
                  <div className="text-[11px] text-[#8B96A5]">Assign Members</div>
                  {teamMembers.map((m: any) => (
                    <label key={m._id} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={newTask.assignedTo.includes(m._id)}
                          onChange={(e) =>
                            setNewTask({
                              ...newTask,
                              assignedTo: e.target.checked
                                ? [...newTask.assignedTo, m._id]
                                : newTask.assignedTo.filter((x) => x !== m._id),
                            })
                          }
                        />
                        {m.name}
                      </span>
                      <span className={m.activeTaskCount >= (m.maxActiveTasks || 6) ? "text-red-400" : "text-[#8B96A5]"}>
                        {m.activeTaskCount} active
                      </span>
                    </label>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={newTask.clientVisible} onChange={(e) => setNewTask({ ...newTask, clientVisible: e.target.checked })} />
                  Client Visible
                </label>
                <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">Add Task</button>
              </form>

              <div className="lg:col-span-8 space-y-2.5">
                {tasks.map((t: any) => (
                  <div key={t._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      <div className="font-bold text-white">{t.title}</div>
                      <div className="text-[#8B96A5]">
                        {t.priority} • {t.assignedNames?.join(", ") || "Unassigned"} • {t.clientVisible ? "Client Visible" : "Internal"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={t.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/tasks/${t._id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ status: e.target.value }),
                          });
                          load();
                        }}
                        className="px-2 py-1 rounded bg-[#08090D] border border-[#242C38] text-xs"
                      >
                        {["Assigned", "To Do", "In Progress", "Under Review", "Revision Required", "Completed", "Blocked"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={async () => {
                          await fetch(`/api/admin/tasks/${t._id}`, { method: "DELETE" });
                          load();
                        }}
                        className="p-1.5 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. MILESTONES */}
          {tab === "Milestones" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const r = await fetch("/api/admin/milestones", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...newMilestone, projectId: id }),
                  });
                  if ((await r.json()).success) {
                    showToast("Milestone added");
                    setNewMilestone({ name: "", description: "", weight: 20, dueDate: "", requiresClientApproval: true, clientVisible: true });
                    load();
                  }
                }}
                className="lg:col-span-4 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit"
              >
                <div className="text-sm font-bold">Add Milestone</div>
                <input required placeholder="Milestone Name *" value={newMilestone.name} onChange={(e) => setNewMilestone({ ...newMilestone, name: e.target.value })} className={inputCls} />
                <textarea rows={2} placeholder="Description" value={newMilestone.description} onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })} className={inputCls} />
                <input type="number" min={1} max={100} placeholder="Weight %" value={newMilestone.weight} onChange={(e) => setNewMilestone({ ...newMilestone, weight: Number(e.target.value) })} className={inputCls} />
                <input type="date" value={newMilestone.dueDate} onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={newMilestone.clientVisible} onChange={(e) => setNewMilestone({ ...newMilestone, clientVisible: e.target.checked })} />
                  Client Visible
                </label>
                <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">Create Milestone</button>
              </form>

              <div className="lg:col-span-8 space-y-2.5">
                {milestones.map((m: any) => (
                  <div key={m._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      <div className="font-bold text-white">#{m.sequence} {m.name} (Weight: {m.weight}%)</div>
                      <div className="text-[#8B96A5]">{m.description}</div>
                      {m.approvalDecision?.decision && (
                        <div className="text-emerald-400 mt-1">
                          Client Decision: {m.approvalDecision.decision} — {m.approvalDecision.comment}
                        </div>
                      )}
                    </div>
                    <select
                      value={m.status}
                      onChange={async (e) => {
                        await fetch(`/api/admin/milestones/${m._id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        load();
                      }}
                      className="px-2 py-1 rounded bg-[#08090D] border border-[#242C38] text-xs"
                    >
                      {["Upcoming", "In Progress", "Completed", "Awaiting Client Approval", "Approved", "Delayed", "Blocked"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. TEAM */}
          {tab === "Team" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
                <h2 className="text-sm font-bold">Assign Team Member & Role</h2>
                <select value={teamPick.memberId} onChange={(e) => setTeamPick({ ...teamPick, memberId: e.target.value })} className={inputCls}>
                  <option value="">Select Team Member...</option>
                  {teamMembers.map((m: any) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.activeTaskCount} active tasks {m.activeTaskCount > (m.maxActiveTasks || 6) ? "— OVERLOADED" : ""})
                    </option>
                  ))}
                </select>
                <input placeholder="Role on Project (e.g. Frontend Developer)" value={teamPick.role} onChange={(e) => setTeamPick({ ...teamPick, role: e.target.value })} className={inputCls} />
                <input placeholder="Responsibility" value={teamPick.responsibility} onChange={(e) => setTeamPick({ ...teamPick, responsibility: e.target.value })} className={inputCls} />
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={teamPick.clientVisible} onChange={(e) => setTeamPick({ ...teamPick, clientVisible: e.target.checked })} />
                  Visible to Client in Client Portal
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const member = teamMembers.find((m: any) => m._id === teamPick.memberId);
                    if (!member) return;
                    const updated = [
                      ...(project.teamAssignments || []).filter((a: any) => a.memberId !== teamPick.memberId),
                      {
                        memberId: member._id,
                        memberName: member.name,
                        avatar: member.avatar,
                        role: teamPick.role,
                        responsibility: teamPick.responsibility,
                        clientVisible: teamPick.clientVisible,
                      },
                    ];
                    patchProject({ teamAssignments: updated });
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
                >
                  Assign to Project
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
                <h2 className="text-sm font-bold">Assigned Team ({(project.teamAssignments || []).length})</h2>
                {(project.teamAssignments || []).map((a: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-white">{a.memberName}</div>
                      <div className="text-[#FF6B2C]">{a.role} • {a.clientVisible ? "Client Visible" : "Hidden from Client"}</div>
                    </div>
                    <button
                      onClick={() => patchProject({ teamAssignments: (project.teamAssignments || []).filter((_: any, idx: number) => idx !== i) })}
                      className="text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PROGRESS */}
          {tab === "Progress" && (
            <div className="max-w-xl p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
              <div className="text-sm font-bold">Authoritative Progress Mode</div>
              <select
                value={progressOverride.progressMode}
                onChange={(e) => setProgressOverride({ ...progressOverride, progressMode: e.target.value })}
                className={inputCls}
              >
                <option value="milestone_weighted">Weighted Milestones (Recommended)</option>
                <option value="task_weighted">Completed Task Contribution</option>
                <option value="manual">Authorized Manager Override (Requires Reason)</option>
              </select>
              {progressOverride.progressMode === "manual" && (
                <>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={progressOverride.manualProgressAdjustment}
                    onChange={(e) => setProgressOverride({ ...progressOverride, manualProgressAdjustment: Number(e.target.value) })}
                    className={inputCls}
                  />
                  <input
                    placeholder="Adjustment reason *"
                    value={progressOverride.manualProgressReason}
                    onChange={(e) => setProgressOverride({ ...progressOverride, manualProgressReason: e.target.value })}
                    className={inputCls}
                  />
                </>
              )}
              <button onClick={() => patchProject(progressOverride)} className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
                Recalculate & Save Progress Settings
              </button>
            </div>
          )}

          {/* 6. DAILY REPORTS */}
          {tab === "Daily Reports" && (
            <div className="space-y-3">
              {dailyReports.map((r: any) => (
                <div key={r._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-3 text-xs">
                  <div>
                    <div className="font-bold text-white">{r.memberName} • {new Date(r.date).toLocaleDateString()} ({r.progressPercent}%)</div>
                    <p className="text-[#8B96A5]">{r.workedOn}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        await fetch(`/api/admin/daily-reports/${r._id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ reviewStatus: "approved", clientVisible: true }),
                        });
                        showToast("Approved & published to Client Portal");
                        load();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      Approve & Publish to Client
                    </button>
                    <button
                      onClick={async () => {
                        await fetch(`/api/admin/daily-reports/${r._id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ reviewStatus: "revision_requested", clientVisible: false }),
                        });
                        load();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold"
                    >
                      Request Revision
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 7. CLIENT FEEDBACK & CHANGE REQUESTS */}
          {tab === "Client Feedback" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <h2 className="text-sm font-bold">Client Feedback ({feedback.length})</h2>
                {feedback.map((f: any) => (
                  <div key={f._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 text-xs">
                    <div className="flex justify-between font-bold text-[#FF6B2C]">
                      <span>{f.feedbackType}</span>
                      <span>{f.status}</span>
                    </div>
                    <p className="text-white">{f.message}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          await fetch("/api/admin/feedback", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: f._id, convertToTask: true }),
                          });
                          showToast("Converted feedback to task!");
                          load();
                        }}
                        className="px-3 py-1 rounded bg-[#FF6B2C] text-white font-bold"
                      >
                        Convert to Task
                      </button>
                      <button
                        onClick={async () => {
                          await fetch("/api/admin/feedback", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: f._id, status: "resolved" }),
                          });
                          load();
                        }}
                        className="px-3 py-1 rounded bg-emerald-600 text-white font-bold"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-bold">Change Requests & Risk Register</h2>
                {changeRequests.map((c: any) => (
                  <div key={c._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2 text-xs">
                    <div className="font-bold text-white">{c.title} ({c.status})</div>
                    <p className="text-[#8B96A5]">{c.description}</p>
                    <button
                      onClick={async () => {
                        const cost = prompt("Estimated Additional Cost (₹)?", "2500");
                        const days = prompt("Estimated Additional Days?", "4");
                        await fetch("/api/admin/change-requests", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            id: c._id,
                            status: "Quoted",
                            estimatedAdditionalCost: Number(cost) || 0,
                            estimatedAdditionalDays: Number(days) || 0,
                          }),
                        });
                        load();
                      }}
                      className="px-3 py-1 rounded bg-[#FF6B2C] text-white font-bold"
                    >
                      Send Quote to Client
                    </button>
                  </div>
                ))}

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/risks", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ...newRisk, projectId: id }),
                    });
                    setNewRisk({ title: "", description: "", category: "Technical", severity: "Medium", mitigation: "", visibility: "internal" });
                    load();
                  }}
                  className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2"
                >
                  <div className="text-xs font-bold">Log Project Risk</div>
                  <input required placeholder="Risk Title" value={newRisk.title} onChange={(e) => setNewRisk({ ...newRisk, title: e.target.value })} className={inputCls} />
                  <input required placeholder="Mitigation plan" value={newRisk.mitigation} onChange={(e) => setNewRisk({ ...newRisk, mitigation: e.target.value })} className={inputCls} />
                  <select value={newRisk.severity} onChange={(e) => setNewRisk({ ...newRisk, severity: e.target.value })} className={inputCls}>
                    {["Low", "Medium", "High", "Critical"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button type="submit" className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold">Log Risk</button>
                </form>
              </div>
            </div>
          )}

          {/* 8. FILES */}
          {tab === "Files" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch("/api/admin/files", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...newFile, projectId: id }),
                  });
                  setNewFile({ name: "", url: "", category: "Deliverables", visibility: "client_visible", version: "v1.0" });
                  load();
                }}
                className="lg:col-span-4 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit"
              >
                <div className="text-sm font-bold">Upload Project File</div>
                <input required placeholder="File Name *" value={newFile.name} onChange={(e) => setNewFile({ ...newFile, name: e.target.value })} className={inputCls} />
                <input required placeholder="Cloudinary / File URL *" value={newFile.url} onChange={(e) => setNewFile({ ...newFile, url: e.target.value })} className={inputCls} />
                <select value={newFile.visibility} onChange={(e) => setNewFile({ ...newFile, visibility: e.target.value })} className={inputCls}>
                  <option value="client_visible">Client Visible</option>
                  <option value="internal">Internal Only</option>
                  <option value="admin_only">Admin Only</option>
                </select>
                <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">Save File</button>
              </form>
              <div className="lg:col-span-8 space-y-2">
                {files.map((f: any) => (
                  <div key={f._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-white">{f.name} ({f.version})</div>
                      <div className="text-[#FF6B2C]">{f.category} • {f.visibility}</div>
                    </div>
                    <a href={f.url} target="_blank" rel="noreferrer" className="text-[#FF6B2C] font-bold">Open</a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. ACTIVITY */}
          {tab === "Activity" && (
            <div className="space-y-2">
              {activities.map((a: any) => (
                <div key={a._id} className="p-3.5 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between text-xs">
                  <div>
                    <span className="font-bold text-white">{a.title}</span>{" "}
                    <span className="text-[#FF6B2C]">({a.visibility})</span>
                    <div className="text-[#8B96A5]">{a.summary}</div>
                  </div>
                  <span className="text-[#8B96A5] shrink-0">{a.actorName}</span>
                </div>
              ))}
            </div>
          )}

          {/* 10. SETTINGS & OWNERSHIP */}
          {tab === "Settings" && (
            <div className="max-w-xl p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
              <div className="text-sm font-bold">Project Assignment & Ownership</div>
              <div>
                <label className="block text-xs text-[#8B96A5] mb-1">Assign Client Account</label>
                <select value={project.clientId || ""} onChange={(e) => patchProject({ clientId: e.target.value })} className={inputCls}>
                  <option value="">No Client Linked</option>
                  {clients.map((c: any) => (
                    <option key={c._id} value={c._id}>{c.name} ({c.company})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8B96A5] mb-1">Assign Project Manager</label>
                <select value={project.projectManagerId || ""} onChange={(e) => patchProject({ projectManagerId: e.target.value })} className={inputCls}>
                  <option value="">Select PM...</option>
                  {teamMembers.map((m: any) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8B96A5] mb-1">Client Blocked / Delay Explanation (Client Visible)</label>
                <input
                  defaultValue={project.clientBlockedNotice || ""}
                  onBlur={(e) => patchProject({ clientBlockedNotice: e.target.value })}
                  placeholder="Optional client-safe notice if delayed..."
                  className={inputCls}
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
