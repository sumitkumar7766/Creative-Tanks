"use client";

import React, { useState } from "react";
import {
  Calendar,
  MapPin,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  FolderGit2,
  FileText,
  Trophy,
  Plus,
  Save,
  Sliders,
} from "lucide-react";
import { EVENT_CATEGORIES, EVENT_STATUSES, WorkspaceMode, fmtDate, fmtDateInput } from "./event-types";

export function EventOverviewTab({
  mode,
  event,
  memberships,
  tasks,
  documents,
  collaborations,
  breakdown,
  onPatchEvent,
}: {
  mode: WorkspaceMode;
  event: any;
  memberships: any[];
  tasks: any[];
  documents: any[];
  collaborations: any[];
  breakdown: any;
  onPatchEvent: (payload: Record<string, any>) => Promise<void>;
}) {
  const [manualPct, setManualPct] = useState(
    String(event.manualProgressAdjustment ?? breakdown?.overallProgress ?? 0)
  );
  const [manualReason, setManualReason] = useState(event.manualProgressReason || "");
  const [saving, setSaving] = useState(false);

  const leader = memberships.find((m) => m.isTeamLeader && m.status !== "Removed");
  const activeMembers = memberships.filter((m) => !["Removed", "Declined"].includes(m.status));
  const announcements = collaborations
    .filter((c) => c.kind === "announcement" || c.kind === "discussion")
    .slice(0, 4);
  const upcomingTasks = tasks
    .filter((t) => t.status !== "Completed" && t.status !== "Cancelled" && t.dueDate)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-4">
          <div className="text-[11px] text-slate-400">Overall Event Progress</div>
          <div className="text-2xl font-bold text-[#FF6B2C] mt-1">
            {breakdown?.overallProgress ?? event.calculatedProgress ?? 0}%
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 mt-2 overflow-hidden">
            <div
              className="h-full bg-[#FF6B2C] transition-all"
              style={{ width: `${breakdown?.overallProgress ?? event.calculatedProgress ?? 0}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-500 mt-1.5">
            Tasks {breakdown?.taskProgress || 0}% · Checklist {breakdown?.checklistProgress || 0}%
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121720] p-4">
          <div className="text-[11px] text-slate-400">Tasks Completed</div>
          <div className="text-2xl font-bold text-white mt-1">
            {breakdown?.completedTasks || 0} / {breakdown?.totalTasks || 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-2">
            <span className="text-amber-300">{breakdown?.inReviewTasks || 0} in review</span>
            {breakdown?.blockedTasks > 0 && (
              <span className="text-rose-400">· {breakdown.blockedTasks} blocked</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121720] p-4">
          <div className="text-[11px] text-slate-400">Event Team Size</div>
          <div className="text-2xl font-bold text-white mt-1">
            {activeMembers.length} / {event.teamSizeLimit || 5}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 truncate">
            Leader: <span className="text-emerald-300">{leader?.memberName || "Unassigned"}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121720] p-4">
          <div className="text-[11px] text-slate-400">Registration &amp; Submission</div>
          <div className="text-sm font-bold text-white mt-1">
            {event.registration?.status || "Not Started"}
          </div>
          <div className="text-[11px] text-[#FF6B2C] mt-1">
            {event.registration?.submissionStatus || "Not Submitted"}
          </div>
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#FF6B2C]" /> Event Journey &amp; Key Dates
          </h3>
          {event.mode && (
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
              {event.mode} {event.city ? `· ${event.city}` : ""}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: "Reg. Opens", val: event.registrationStartDate },
            { label: "Reg. Deadline", val: event.registrationDeadline },
            { label: "Team Lock", val: event.teamFormationDeadline },
            { label: "Event Start", val: event.startDate },
            { label: "Submission Due", val: event.submissionDeadline },
            { label: "Results Date", val: event.resultAnnouncementDate },
          ].map((d) => (
            <div key={d.label} className="rounded-xl bg-[#08090D] border border-white/10 p-3">
              <div className="text-[10px] text-slate-400 uppercase">{d.label}</div>
              <div className="font-semibold text-white mt-1">{fmtDate(d.val)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Member-wise Contribution Breakdown */}
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-[#FF6B2C]" /> Member-Wise Progress &amp; Contributions
        </h3>
        {breakdown?.memberBreakdown?.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {breakdown.memberBreakdown.map((mb: any) => (
              <div
                key={mb.memberId}
                className="rounded-xl bg-[#08090D] border border-white/10 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">{mb.memberName}</div>
                    <div className="text-[11px] text-[#FF6B2C]">{mb.role}</div>
                  </div>
                  <div className="text-right text-[11px]">
                    <div className="font-bold text-white">{mb.completionPct}%</div>
                    <div className="text-slate-400">{mb.hoursLogged}h logged</div>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${mb.completionPct}%` }} />
                </div>
                <div className="text-[10px] text-slate-400">
                  {mb.completedCount} completed · {mb.inProgressCount} active · {mb.assignedCount} total assigned
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No members assigned yet.</p>
        )}
      </div>

      {/* Bottom 2-Col Summary: Upcoming Deadlines + Recent Docs & Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" /> Upcoming Deadlines &amp; Latest Updates
          </h3>
          {upcomingTasks.length === 0 ? (
            <p className="text-xs text-slate-400">No pending task deadlines.</p>
          ) : (
            <div className="space-y-2">
              {upcomingTasks.map((t) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-xs"
                >
                  <span className="text-white font-medium truncate">{t.title}</span>
                  <span className="text-amber-300 shrink-0">{fmtDate(t.dueDate)}</span>
                </div>
              ))}
            </div>
          )}
          {announcements.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-semibold text-slate-400">Recent Feed</div>
              {announcements.map((a) => (
                <div key={a._id} className="text-xs text-slate-300 rounded-lg bg-[#08090D] p-2.5">
                  <span className="font-semibold text-[#FF6B2C]">{a.authorName}: </span>
                  {a.message}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-[#FF6B2C]" /> Important Links &amp; Recent Documents
          </h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {event.websiteUrl && (
              <a
                href={event.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-slate-200 hover:border-[#FF6B2C]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Event Website
              </a>
            )}
            {event.unstopUrl && (
              <a
                href={event.unstopUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-slate-200 hover:border-[#FF6B2C]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Unstop Page
              </a>
            )}
            {event.projectLink?.githubUrl && (
              <a
                href={event.projectLink.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-slate-200 hover:border-[#FF6B2C]"
              >
                <ExternalLink className="w-3.5 h-3.5" /> GitHub Repo
              </a>
            )}
          </div>
          <div className="space-y-2">
            {documents.slice(0, 4).map((d) => (
              <a
                key={d._id}
                href={d.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-xs hover:border-[#FF6B2C]/50"
              >
                <span className="flex items-center gap-2 text-white truncate">
                  <FileText className="w-3.5 h-3.5 text-[#FF6B2C] shrink-0" />
                  {d.fileName}
                </span>
                <span className="text-[10px] text-slate-400 shrink-0">{d.category}</span>
              </a>
            ))}
          </div>

          {mode === "admin" && (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#FF6B2C]" /> Manual Progress Override (Audit Logged)
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={manualPct}
                  onChange={(e) => setManualPct(e.target.value)}
                  className="w-20 rounded-lg bg-[#08090D] border border-white/10 px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  placeholder="Mandatory reason for override..."
                  className="flex-1 min-w-[160px] rounded-lg bg-[#08090D] border border-white/10 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    await onPatchEvent({
                      progressMode: "manual",
                      manualProgressAdjustment: Number(manualPct),
                      manualProgressReason: manualReason,
                    });
                    setSaving(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FF6B2C] text-white text-xs font-semibold"
                >
                  Apply
                </button>
                {event.progressMode === "manual" && (
                  <button
                    type="button"
                    onClick={() => onPatchEvent({ progressMode: "weighted" })}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 text-slate-200 text-xs"
                  >
                    Reset Weighted
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EventDetailsTab({
  mode,
  event,
  onPatchEvent,
}: {
  mode: WorkspaceMode;
  event: any;
  onPatchEvent: (payload: Record<string, any>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: event.name || "",
    category: event.category || "Hackathon",
    organizer: event.organizer || "",
    description: event.description || "",
    eventYear: String(event.eventYear || new Date().getFullYear()),
    mode: event.mode || "Hybrid",
    venue: event.venue || "",
    city: event.city || "",
    state: event.state || "",
    country: event.country || "India",
    websiteUrl: event.websiteUrl || "",
    registrationUrl: event.registrationUrl || "",
    unstopUrl: event.unstopUrl || "",
    officialUrl: event.officialUrl || "",
    contactInfo: event.contactInfo || "",
    registrationStartDate: fmtDateInput(event.registrationStartDate),
    registrationDeadline: fmtDateInput(event.registrationDeadline),
    teamFormationDeadline: fmtDateInput(event.teamFormationDeadline),
    startDate: fmtDateInput(event.startDate),
    endDate: fmtDateInput(event.endDate),
    submissionDeadline: fmtDateInput(event.submissionDeadline),
    resultAnnouncementDate: fmtDateInput(event.resultAnnouncementDate),
    eligibilityCriteria: event.eligibilityCriteria || "",
    participationRules: event.participationRules || "",
    themesText: (event.themes || []).join(", "),
    tracksText: (event.tracks || []).join(", "),
    problemStatementsText: (event.problemStatements || []).join("\n"),
    teamSizeLimit: String(event.teamSizeLimit || 5),
    prizePool: event.prizePool || "",
    registrationFee: event.registrationFee || "",
    submissionRequirements: event.submissionRequirements || "",
    status: event.status || "upcoming",
    priority: event.priority || "Normal",
    internalNotes: event.internalNotes || "",
  });
  const [saving, setSaving] = useState(false);

  if (mode === "team") {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-5 text-sm">
        <div>
          <h3 className="text-lg font-bold text-white">{event.name}</h3>
          <p className="text-xs text-[#FF6B2C] mt-0.5">
            {event.category} · Organized by {event.organizer} · {event.mode}
          </p>
        </div>
        {event.description && <p className="text-xs text-slate-300 leading-relaxed">{event.description}</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 space-y-1.5">
            <div className="font-semibold text-white">Eligibility &amp; Rules</div>
            <p className="text-slate-300">{event.eligibilityCriteria || "Standard participant eligibility"}</p>
            {event.participationRules && <p className="text-slate-400 mt-1">{event.participationRules}</p>}
          </div>
          <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 space-y-1.5">
            <div className="font-semibold text-white">Location &amp; Prizes</div>
            <p className="text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#FF6B2C]" />
              {[event.venue, event.city, event.state, event.country].filter(Boolean).join(", ") || event.mode}
            </p>
            {event.prizePool && (
              <p className="text-amber-300 flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" /> Prize Pool: {event.prizePool}
              </p>
            )}
          </div>
        </div>
        {(event.problemStatements?.length > 0 || event.themes?.length > 0) && (
          <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 space-y-2 text-xs">
            <div className="font-semibold text-white">Themes &amp; Problem Statements</div>
            <div className="flex flex-wrap gap-1.5">
              {(event.themes || []).map((t: string) => (
                <span key={t} className="px-2.5 py-0.5 rounded bg-white/5 text-slate-200">{t}</span>
              ))}
            </div>
            {(event.problemStatements || []).map((ps: string, idx: number) => (
              <div key={idx} className="text-slate-300">• {ps}</div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await onPatchEvent({
          ...form,
          eventYear: Number(form.eventYear) || new Date().getFullYear(),
          teamSizeLimit: Number(form.teamSizeLimit) || 5,
          themes: form.themesText.split(",").map((s: string) => s.trim()).filter(Boolean),
          tracks: form.tracksText.split(",").map((s: string) => s.trim()).filter(Boolean),
          problemStatements: form.problemStatementsText.split("\n").map((s: string) => s.trim()).filter(Boolean),
        });
        setSaving(false);
      }}
      className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-5 text-xs"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-slate-400 block mb-1">Event Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Organizer</label>
          <input value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white">
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white">
            {EVENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Mode</label>
          <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white">
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Team Size Limit</label>
          <input type="number" value={form.teamSizeLimit} onChange={(e) => setForm({ ...form, teamSizeLimit: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Registration Deadline</label>
          <input type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Event Start Date</label>
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Submission Deadline</label>
          <input type="date" value={form.submissionDeadline} onChange={(e) => setForm({ ...form, submissionDeadline: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Unstop URL</label>
          <input value={form.unstopUrl} onChange={(e) => setForm({ ...form, unstopUrl: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Website URL</label>
          <input value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Prize Pool</label>
          <input value={form.prizePool} onChange={(e) => setForm({ ...form, prizePool: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
      </div>
      <div>
        <label className="text-slate-400 block mb-1">Description</label>
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-slate-400 block mb-1">Themes (comma-separated)</label>
          <input value={form.themesText} onChange={(e) => setForm({ ...form, themesText: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Internal Admin Notes (hidden from team)</label>
          <input value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} className="w-full rounded-lg bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white">
          <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save Event Details"}
        </button>
      </div>
    </form>
  );
}
