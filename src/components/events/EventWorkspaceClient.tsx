"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Archive,
} from "lucide-react";
import { WorkspaceMode, fmtDate } from "./event-types";
import { EventOverviewTab, EventDetailsTab } from "./EventOverviewTab";
import { EventTeamTab } from "./EventTeamTab";
import { EventTasksTab } from "./EventTasksTab";
import { EventDocumentsTab, EventProjectAndSubmissionsTab } from "./EventDocsAndProjectTab";
import {
  EventCollaborationTab,
  EventResultsAndSettingsTab,
} from "./EventCollaborationAndResultsTab";

const ADMIN_TABS = [
  { id: "overview", label: "Overview" },
  { id: "details", label: "Event Details" },
  { id: "team", label: "Team Members" },
  { id: "tasks", label: "Tasks" },
  { id: "project", label: "Project" },
  { id: "timeline", label: "Timeline" },
  { id: "documents", label: "Documents" },
  { id: "submissions", label: "Submissions" },
  { id: "discussions", label: "Discussions" },
  { id: "meetings", label: "Meetings" },
  { id: "activity", label: "Activity Logs" },
  { id: "results", label: "Results & Achievements" },
  { id: "settings", label: "Settings" },
] as const;

const TEAM_TABS = [
  { id: "overview", label: "Overview" },
  { id: "team", label: "Team" },
  { id: "my_tasks", label: "My Tasks" },
  { id: "tasks", label: "Team Tasks" },
  { id: "documents", label: "Documents" },
  { id: "project", label: "Project" },
  { id: "submissions", label: "Submissions" },
  { id: "timeline", label: "Timeline" },
  { id: "discussions", label: "Discussion" },
  { id: "results", label: "Results & Proof" },
] as const;

export default function EventWorkspaceClient({
  eventId,
  mode,
}: {
  eventId: string;
  mode: WorkspaceMode;
}) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [toast, setToast] = useState<{ msg: string; isErr?: boolean } | null>(null);

  const apiBase =
    mode === "admin" ? `/api/admin/events/${eventId}` : `/api/team/events/${eventId}`;

  const showMsg = (msg: string, isErr = false) => {
    setToast({ msg, isErr });
    setTimeout(() => setToast(null), 4000);
  };

  const loadWorkspace = useCallback(
    async (silent = false) => {
      if (!silent) setSyncing(true);
      try {
        const res = await fetch(apiBase);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load event workspace");
        }
        setData(json.data);
      } catch (err: any) {
        if (!silent) showMsg(err.message, true);
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    loadWorkspace();
    // Live sync polling every 12s for near-real-time task/discussion updates
    const timer = setInterval(() => {
      loadWorkspace(true);
    }, 12000);
    return () => clearInterval(timer);
  }, [loadWorkspace]);

  async function patchEvent(payload: Record<string, any>) {
    const res = await fetch(apiBase, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (!res.ok || !j.success) {
      showMsg(j.error || "Update failed", true);
      return;
    }
    showMsg("Saved changes!");
    await loadWorkspace(true);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-300 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#FF6B2C]" />
        Loading Event Workspace...
      </div>
    );
  }

  if (!data?.event) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-center space-y-3">
        <p className="text-sm text-rose-200">{toast?.msg || "Event not found or access denied."}</p>
        <Link
          href={mode === "admin" ? "/admin/events" : "/team/events"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF6B2C]"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Events
        </Link>
      </div>
    );
  }

  const { event, memberships, tasks, documents, collaborations, breakdown } = data;
  const tabs = mode === "admin" ? ADMIN_TABS : TEAM_TABS;

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl border border-white/10 bg-[#121720] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={mode === "admin" ? "/admin/events" : "/team/events"}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {mode === "admin" ? "All Events" : "My Events"}
          </Link>
          <div className="flex items-center gap-2">
            {event.isArchived && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] text-amber-300">
                <Archive className="w-3 h-3" /> Archived
              </span>
            )}
            <button
              type="button"
              onClick={() => loadWorkspace()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin text-[#FF6B2C]" : ""}`} />
              Sync Live
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] border border-[#FF6B2C]/30">
                {event.category}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/5 text-slate-300 uppercase">
                {event.status}
              </span>
              {event.resultSummary?.resultStatus && event.resultSummary.resultStatus !== "Pending" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  <Trophy className="w-3 h-3" /> {event.resultSummary.resultStatus}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">{event.name}</h1>
            <p className="text-xs text-slate-400 mt-1">
              Organized by <span className="text-slate-200">{event.organizer}</span> · {event.mode}
              {event.startDate ? ` · Starts ${fmtDate(event.startDate)}` : ""}
              {event.submissionDeadline ? ` · Submission Due ${fmtDate(event.submissionDeadline)}` : ""}
            </p>
          </div>
          {mode === "team" && data.myMembership && (
            <div className="rounded-2xl bg-[#08090D] border border-white/10 px-4 py-3 text-xs">
              <div className="text-slate-400 text-[10px] uppercase">My Event Role</div>
              <div className="font-bold text-[#FF6B2C] mt-0.5">
                {data.myMembership.role}
                {data.myMembership.isTeamLeader ? " (Team Leader)" : ""}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
            toast.isErr
              ? "border-rose-500/40 bg-rose-500/10 text-rose-200"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {toast.isErr ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              activeTab === t.id
                ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                : "bg-[#121720] text-slate-300 border-white/10 hover:bg-white/5"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <EventOverviewTab
          mode={mode}
          event={event}
          memberships={memberships}
          tasks={tasks}
          documents={documents}
          collaborations={collaborations}
          breakdown={breakdown}
          onPatchEvent={patchEvent}
        />
      )}

      {(activeTab === "details" || activeTab === "timeline") && (
        <EventDetailsTab mode={mode} event={event} onPatchEvent={patchEvent} />
      )}

      {activeTab === "team" && (
        <EventTeamTab
          mode={mode}
          eventId={eventId}
          memberships={memberships}
          availableMembers={data.availableMembers || []}
          onReload={() => loadWorkspace(true)}
          onFeedback={showMsg}
        />
      )}

      {(activeTab === "tasks" || activeTab === "my_tasks") && (
        <EventTasksTab
          mode={mode}
          event={event}
          eventId={eventId}
          tasks={tasks}
          memberships={memberships}
          myMembership={data.myMembership}
          onlyMine={activeTab === "my_tasks"}
          onReload={() => loadWorkspace(true)}
          onFeedback={showMsg}
        />
      )}

      {activeTab === "documents" && (
        <EventDocumentsTab
          mode={mode}
          event={event}
          eventId={eventId}
          documents={documents}
          myMembership={data.myMembership}
          onReload={() => loadWorkspace(true)}
          onFeedback={showMsg}
        />
      )}

      {(activeTab === "project" || activeTab === "submissions") && (
        <EventProjectAndSubmissionsTab
          tab={activeTab}
          mode={mode}
          event={event}
          myMembership={data.myMembership}
          availableProjects={data.availableProjects || []}
          onSaveProject={(p) => patchEvent({ projectLink: p })}
          onSaveRegistration={(r) => patchEvent({ registration: r })}
        />
      )}

      {(activeTab === "discussions" || activeTab === "meetings" || activeTab === "activity") && (
        <EventCollaborationTab
          kindFilter={activeTab === "activity" ? "activity" : activeTab === "meetings" ? "meetings" : "discussions"}
          mode={mode}
          eventId={eventId}
          collaborations={collaborations}
          myMembership={data.myMembership}
          onReload={() => loadWorkspace(true)}
          onFeedback={showMsg}
        />
      )}

      {(activeTab === "results" || activeTab === "settings") && (
        <EventResultsAndSettingsTab
          tab={activeTab}
          mode={mode}
          event={event}
          eventId={eventId}
          memberships={memberships}
          myMembership={data.myMembership}
          onReload={() => loadWorkspace(true)}
          onPatchEvent={patchEvent}
          onFeedback={showMsg}
        />
      )}
    </div>
  );
}
