"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  FolderKanban,
  Bell,
  Clock,
  ArrowRight,
  Sparkles,
  Check,
  X,
  AlertCircle,
  Loader2,
  Calendar,
} from "lucide-react";

const AVAILABILITY_OPTIONS = [
  "Available",
  "Open to Collaboration",
  "Busy",
  "Not Available",
] as const;

export default function TeamDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingAvail, setSavingAvail] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/team/dashboard", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Failed to load dashboard.");
        return;
      }
      setData(json.data);
    } catch {
      setError("Network error while loading your workspace.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleAvailabilityChange(label: string) {
    setSavingAvail(true);
    setFeedback("");
    try {
      const res = await fetch("/api/team/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availabilityLabel: label }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setData((prev: any) =>
          prev
            ? {
                ...prev,
                summary: { ...prev.summary, availabilityLabel: label },
              }
            : prev
        );
        setFeedback(`Availability updated to "${label}".`);
      }
    } finally {
      setSavingAvail(false);
    }
  }

  async function handleInvitation(eventId: string, action: "accept" | "decline") {
    setRespondingId(eventId);
    setFeedback("");
    try {
      const res = await fetch(`/api/team/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationAction: action }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setFeedback(
          action === "accept"
            ? "Event invitation accepted! You now have full collaboration access."
            : "Event invitation declined."
        );
        await loadDashboard();
      } else {
        setError(json.error || "Could not update invitation.");
      }
    } catch {
      setError("Network error while responding to invitation.");
    } finally {
      setRespondingId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 bg-[#121720] rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-56 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
          <div className="h-56 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 rounded-2xl bg-[#121720] border border-red-500/30 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
        <h2 className="text-base font-bold text-white">{error || "Unable to load workspace"}</h2>
        <button
          type="button"
          onClick={loadDashboard}
          className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    member,
    summary,
    tasks = [],
    projects = [],
    events = [],
    eventInvitations = [],
    eventTasks = [],
    notifications = [],
  } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Welcome back, {member.name}</h1>
          <p className="text-sm text-[#8B96A5]">
            {member.designation} • Collaboration Workspace
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Availability Status"
            disabled={savingAvail}
            value={summary.availabilityLabel || "Available"}
            onChange={(e) => handleAvailabilityChange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-bold text-white focus:outline-none focus:border-[#FF6B2C]"
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                Status: {opt}
              </option>
            ))}
          </select>
          <Link
            href="/team/calendar"
            className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-[#FF6B2C]" /> Calendar
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback("")} className="font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Pending Event Invitations */}
      {eventInvitations.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/35 space-y-3">
          <div className="flex items-center gap-2 text-sm font-black text-white">
            <Sparkles className="w-4 h-4 text-[#FF6B2C]" /> Pending Event Invitations (
            {eventInvitations.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {eventInvitations.map((inv: any) => (
              <div
                key={inv._id}
                className="p-4 rounded-xl bg-[#0D1016] border border-[#242C38] flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-white">{inv.name}</div>
                  <div className="text-xs text-[#8B96A5]">
                    {inv.organizer} • Role: <span className="text-[#FF6B2C]">{inv.myRole}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={respondingId === inv._id}
                    onClick={() => handleInvitation(inv._id, "accept")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
                  >
                    {respondingId === inv._id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )}
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={respondingId === inv._id}
                    onClick={() => handleInvitation(inv._id, "decline")}
                    className="px-3 py-1.5 rounded-lg bg-[#1A2130] border border-[#242C38] hover:border-red-500/40 text-xs font-bold text-red-300 flex items-center gap-1 disabled:opacity-50"
                  >
                    <X className="w-3 h-3" /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-xs text-[#8B96A5] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#FF6B2C]" /> Today&apos;s Tasks
          </div>
          <div className="text-2xl font-black mt-2 text-white">{summary.todaysTasks}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-xs text-[#8B96A5] flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-amber-400" /> Project Tasks
          </div>
          <div className="text-2xl font-black mt-2 text-white">{summary.pendingTasks}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-xs text-[#8B96A5] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF6B2C]" /> Active Events
          </div>
          <div className="text-2xl font-black mt-2 text-white">{summary.activeEvents ?? 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-xs text-[#8B96A5] flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-emerald-400" /> Active Projects
          </div>
          <div className="text-2xl font-black mt-2 text-white">{summary.activeProjects}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] col-span-2 lg:col-span-1">
          <div className="text-xs text-[#8B96A5] flex items-center gap-2">
            <Bell className="w-4 h-4 text-sky-400" /> Unread Alerts
          </div>
          <div className="text-2xl font-black mt-2 text-white">{data.unreadNotificationsCount}</div>
        </div>
      </div>

      {/* Active Events & Event Tasks */}
      {(events.length > 0 || eventTasks.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-white">Active Team Events</h2>
              <Link href="/team/events" className="text-xs text-[#FF6B2C] flex items-center gap-1">
                All Events <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {events.slice(0, 4).map((ev: any) => (
                <Link
                  key={ev._id}
                  href={`/team/events/${ev._id}`}
                  className="block p-3.5 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 space-y-1.5"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold text-sm text-white">{ev.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold">
                      {ev.calculatedProgress ?? 0}%
                    </span>
                  </div>
                  <div className="text-xs text-[#8B96A5] flex justify-between">
                    <span>
                      {ev.myRole} • {ev.category}
                    </span>
                    <span>{ev.pendingTasksCount} open tasks</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-white">My Event Tasks</h2>
              <Link href="/team/calendar" className="text-xs text-[#FF6B2C] flex items-center gap-1">
                Timeline <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {eventTasks.length === 0 ? (
              <p className="text-sm text-[#8B96A5]">No pending event tasks assigned to you.</p>
            ) : (
              <div className="space-y-2.5">
                {eventTasks.slice(0, 5).map((t: any) => (
                  <Link
                    key={t._id}
                    href={`/team/events/${t.eventId}`}
                    className="block p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-bold text-sm text-white truncate">{t.title}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold shrink-0">
                        {t.status}
                      </span>
                    </div>
                    <div className="text-xs text-[#8B96A5] mt-1">
                      {t.eventName} • {t.priority} Priority
                      {t.dueDate ? ` • Due ${new Date(t.dueDate).toLocaleDateString()}` : ""}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Project Tasks & Assigned Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-white">Assigned Project Tasks</h2>
            <Link href="/team/tasks" className="text-xs text-[#FF6B2C] flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-sm text-[#8B96A5]">No project tasks assigned yet.</p>
          ) : (
            <div className="space-y-2.5">
              {tasks.slice(0, 5).map((t: any) => (
                <Link
                  key={t._id}
                  href={`/team/tasks/${t._id}`}
                  className="block p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 transition-all"
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-bold text-sm text-white">{t.title}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold shrink-0">
                      {t.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#8B96A5] mt-1 flex items-center justify-between">
                    <span>
                      {t.projectTitle || "Agency Task"} • {t.priority} Priority
                    </span>
                    {t.dueDate && <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-white">Assigned Projects</h2>
            <Link href="/team/projects" className="text-xs text-[#FF6B2C] flex items-center gap-1">
              All Projects <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-sm text-[#8B96A5]">No projects assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 4).map((p: any) => (
                <Link
                  key={p._id}
                  href={`/team/projects/${p._id}`}
                  className="block p-3.5 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-white">{p.title}</span>
                    <span className="text-xs font-bold text-[#FF6B2C]">
                      {p.calculatedProgress ?? 0}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#1C2330] overflow-hidden">
                    <div
                      className="h-full bg-[#FF6B2C]"
                      style={{ width: `${p.calculatedProgress ?? 0}%` }}
                    />
                  </div>
                  <div className="text-xs text-[#8B96A5] flex justify-between">
                    <span>{p.status}</span>
                    <span>
                      {p.targetDeliveryDate
                        ? `Target: ${new Date(p.targetDeliveryDate).toLocaleDateString()}`
                        : "Ongoing"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-white">Recent Notifications</h2>
          <Link href="/team/notifications" className="text-xs text-[#FF6B2C] hover:underline">
            View All
          </Link>
        </div>
        {notifications.length === 0 ? (
          <p className="text-sm text-[#8B96A5]">No recent notifications.</p>
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 5).map((n: any) => (
              <div
                key={n._id}
                className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex justify-between items-center gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2C]" />}
                    {n.title}
                  </div>
                  <div className="text-xs text-[#8B96A5]">{n.message}</div>
                </div>
                {n.link && (
                  <Link href={n.link} className="text-xs text-[#FF6B2C] shrink-0 font-semibold">
                    Open
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
