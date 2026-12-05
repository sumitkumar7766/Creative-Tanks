"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import {
  CalendarRange,
  Plus,
  Search,
  LayoutGrid,
  Table as TableIcon,
  Download,
  Trophy,
  Users,
  ArrowUpRight,
  X,
  Upload,
  Trash2,
} from "lucide-react";
import { EVENT_CATEGORIES, fmtDate, uploadEventAsset } from "@/components/events/event-types";

export default function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any>({});
  const [registeredMembers, setRegisteredMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [createOpen, setCreateOpen] = useState(false);

  async function handleDeleteEvent(ev: any) {
    if (!window.confirm(`Delete "${ev.name}" permanently? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/events/${ev._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "Failed to delete event", "error");
        return;
      }
      showToast("Event deleted");
      setEvents((prev) => prev.filter((item) => item._id !== ev._id));
    } catch {
      showToast("Network error while deleting event", "error");
    }
  }

  const [form, setForm] = useState({
    name: "",
    category: "Hackathon",
    organizer: "",
    description: "",
    bannerUrl: "",
    eventYear: String(new Date().getFullYear()),
    mode: "Hybrid",
    venue: "",
    city: "",
    state: "",
    country: "India",
    websiteUrl: "",
    registrationUrl: "",
    unstopUrl: "",
    officialUrl: "",
    contactInfo: "",
    registrationStartDate: "",
    registrationDeadline: "",
    teamFormationDeadline: "",
    startDate: "",
    endDate: "",
    submissionDeadline: "",
    resultAnnouncementDate: "",
    eligibilityCriteria: "",
    participationRules: "",
    themesText: "",
    problemStatementsText: "",
    tracksText: "",
    teamSizeLimit: "5",
    requiredDocumentsText: "",
    submissionRequirements: "",
    registrationFee: "",
    prizePool: "",
    coordinatorId: "",
    coordinatorName: "",
    priority: "Normal",
    status: "upcoming",
    isPublishedToParticipants: true,
    internalNotes: "",
  });

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        status: statusFilter,
        category: categoryFilter,
        search,
      });
      const res = await fetch(`/api/admin/events?${qs.toString()}`);
      const json = await res.json();
      if (json.success) {
        setEvents(json.data.events || []);
        setKpis(json.data.kpis || {});
        setRegisteredMembers(json.data.registeredMembers || []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => loadEvents(), 200);
    return () => clearTimeout(t);
  }, [loadEvents]);

  async function handleCreate(e: React.FormEvent, asDraft = false) {
    e.preventDefault();
    const coord = registeredMembers.find((m) => m._id === form.coordinatorId);
    const payload = {
      ...form,
      status: asDraft ? "draft" : form.status,
      isPublishedToParticipants: !asDraft,
      eventYear: Number(form.eventYear) || new Date().getFullYear(),
      teamSizeLimit: Number(form.teamSizeLimit) || 5,
      coordinatorName: coord?.name || "",
      themes: form.themesText.split(",").map((s) => s.trim()).filter(Boolean),
      tracks: form.tracksText.split(",").map((s) => s.trim()).filter(Boolean),
      requiredDocuments: form.requiredDocumentsText.split(",").map((s) => s.trim()).filter(Boolean),
      problemStatements: form.problemStatementsText.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json();
    if (res.ok && j.success) {
      showToast(asDraft ? "Event saved as draft" : "Event created & published!");
      setCreateOpen(false);
      loadEvents();
    } else {
      showToast(j.error || "Creation failed", "error");
    }
  }

  function exportCsv() {
    const headers = [
      "Event Name",
      "Category",
      "Organizer",
      "Year",
      "Mode",
      "Status",
      "Team Leader",
      "Team Count",
      "Progress %",
      "Pending Tasks",
      "Result",
    ];
    const rows = events.map((e) => [
      `"${(e.name || "").replace(/"/g, '""')}"`,
      e.category,
      `"${(e.organizer || "").replace(/"/g, '""')}"`,
      e.eventYear,
      e.mode,
      e.status,
      `"${e.teamLeaderName || ""}"`,
      e.teamCount || 0,
      e.calculatedProgress || 0,
      e.pendingTasks || 0,
      e.resultSummary?.resultStatus || "Pending",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creative-tanks-events-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA] flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-[#FF6B2C]" /> Events &amp; Competitions OS
          </h1>
          <p className="text-xs text-[#8B96A5]">
            Manage hackathons, event-specific teams, tasks, submissions, and verified results.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-xl border border-[#242C38] bg-[#121720] text-xs font-semibold text-slate-200 hover:bg-white/5 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#FF6B2C]" /> Export CSV
          </button>
          <Link
            href="/admin/events/archive"
            className="px-3.5 py-2 rounded-xl border border-[#242C38] bg-[#121720] text-xs font-semibold text-slate-200 hover:bg-white/5"
          >
            Archive ({kpis.archivedEvents || 0})
          </Link>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7f47] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Event
          </button>
        </div>
      </div>

      {/* KPI Dashboard */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Active Events", val: kpis.totalEvents ?? 0, color: "text-white" },
          { label: "Upcoming", val: kpis.upcomingEvents ?? 0, color: "text-sky-300" },
          { label: "Ongoing", val: kpis.ongoingEvents ?? 0, color: "text-[#FF6B2C]" },
          { label: "Completed", val: kpis.completedEvents ?? 0, color: "text-emerald-300" },
          { label: "Cancelled", val: kpis.cancelledEvents ?? 0, color: "text-slate-400" },
          { label: "Total Participations", val: kpis.totalParticipations ?? 0, color: "text-white" },
          { label: "Total Winners", val: kpis.totalWinners ?? 0, color: "text-amber-300" },
          { label: "Total Finalists", val: kpis.totalFinalists ?? 0, color: "text-amber-200" },
          { label: "Requiring Attention", val: kpis.attentionRequired ?? 0, color: "text-rose-400" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#242C38] bg-[#121720] p-4">
            <div className="text-[11px] text-[#8B96A5]">{k.label}</div>
            <div className={`text-2xl font-black mt-1 ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Filters, Search & View Toggle */}
      <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event name, year, organizer, location, or team member..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("card")}
              className={`p-2 rounded-xl border ${
                viewMode === "card"
                  ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                  : "bg-[#08090D] text-slate-400 border-[#242C38]"
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-xl border ${
                viewMode === "table"
                  ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                  : "bg-[#08090D] text-slate-400 border-[#242C38]"
              }`}
              title="Table View"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {[
            { k: "all", l: "All Events" },
            { k: "upcoming", l: "Upcoming" },
            { k: "ongoing", l: "Ongoing" },
            { k: "completed", l: "Completed" },
            { k: "cancelled", l: "Cancelled" },
          ].map((f) => (
            <button
              key={f.k}
              type="button"
              onClick={() => setStatusFilter(f.k)}
              className={`px-3 py-1 rounded-lg border font-semibold ${
                statusFilter === f.k
                  ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                  : "bg-[#08090D] text-slate-300 border-[#242C38]"
              }`}
            >
              {f.l}
            </button>
          ))}
          <span className="mx-1 text-slate-600">|</span>
          {["all", ...EVENT_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategoryFilter(c)}
              className={`px-3 py-1 rounded-lg border font-semibold ${
                categoryFilter === c
                  ? "bg-white/15 text-white border-white/30"
                  : "bg-[#08090D] text-slate-400 border-[#242C38]"
              }`}
            >
              {c === "all" ? "All Categories" : c}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-12 text-center text-xs text-slate-400">
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-12 text-center text-xs text-slate-400">
          No events found. Click &quot;Create Event&quot; to get started.
        </div>
      ) : viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <Link
              key={ev._id}
              href={`/admin/events/${ev._id}`}
              className="group rounded-2xl border border-[#242C38] bg-[#121720] p-5 hover:border-[#FF6B2C]/50 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] font-semibold">
                    {ev.category} · {ev.eventYear}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                    {ev.status}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#FF6B2C] transition flex items-center justify-between gap-2">
                    <span className="truncate">{ev.name}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-500 group-hover:text-[#FF6B2C]" />
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {ev.organizer} · {ev.mode} {ev.city ? `(${ev.city})` : ""}
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Progress</span>
                    <span className="font-bold text-white">{ev.calculatedProgress || 0}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#FF6B2C]"
                      style={{ width: `${ev.calculatedProgress || 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#242C38] flex items-center justify-between text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#FF6B2C]" />
                  {ev.teamCount} ({ev.teamLeaderName})
                </span>
                <div className="flex items-center gap-3">
                  <span>{ev.pendingTasks} pending tasks</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDeleteEvent(ev);
                    }}
                    title="Delete Event"
                    className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#242C38] text-[11px] uppercase text-[#8B96A5]">
              <tr>
                <th className="p-3.5">Event</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Dates</th>
                <th className="p-3.5">Team</th>
                <th className="p-3.5">Progress</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Workspace</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {events.map((ev) => (
                <tr key={ev._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <div className="font-bold text-white">{ev.name}</div>
                    <div className="text-[11px] text-slate-400">{ev.organizer}</div>
                  </td>
                  <td className="p-3.5 text-slate-300">{ev.category} ({ev.eventYear})</td>
                  <td className="p-3.5 text-slate-300">{fmtDate(ev.startDate)}</td>
                  <td className="p-3.5 text-slate-300">{ev.teamCount} · Lead: {ev.teamLeaderName}</td>
                  <td className="p-3.5 font-bold text-[#FF6B2C]">{ev.calculatedProgress || 0}%</td>
                  <td className="p-3.5 uppercase text-[11px] text-slate-300">{ev.status}</td>
                  <td className="p-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/events/${ev._id}`}
                        className="px-3 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteEvent(ev)}
                        title="Delete Event"
                        className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-400 hover:text-rose-300 font-bold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Event Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={(e) => handleCreate(e, false)}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#242C38] bg-[#121720] p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[#242C38] pb-3">
              <h2 className="text-base font-bold text-white">Create New Event / Hackathon</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required placeholder="Event Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <input required placeholder="Organizer Name *" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white">
                {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <input type="number" placeholder="Year" value={form.eventYear} onChange={(e) => setForm({ ...form, eventYear: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white">
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Hybrid">Hybrid</option>
              </select>
              <input placeholder="Venue / City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />

              <div>
                <label className="text-[10px] text-slate-400">Registration Deadline</label>
                <input type="date" value={form.registrationDeadline} onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Event Start Date</label>
                <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400">Submission Deadline</label>
                <input type="date" value={form.submissionDeadline} onChange={(e) => setForm({ ...form, submissionDeadline: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              </div>

              <input placeholder="Unstop URL" value={form.unstopUrl} onChange={(e) => setForm({ ...form, unstopUrl: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <input placeholder="Website URL" value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <input placeholder="Prize Pool (optional)" value={form.prizePool} onChange={(e) => setForm({ ...form, prizePool: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <input type="number" placeholder="Team Size Limit" value={form.teamSizeLimit} onChange={(e) => setForm({ ...form, teamSizeLimit: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
              <select value={form.coordinatorId} onChange={(e) => setForm({ ...form, coordinatorId: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white">
                <option value="">Internal Event Coordinator...</option>
                {registeredMembers.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
              </select>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white">
                <option value="Normal">Priority: Normal</option>
                <option value="High">Priority: High</option>
                <option value="Critical">Priority: Critical</option>
                <option value="Low">Priority: Low</option>
              </select>
            </div>

            <textarea rows={2} placeholder="Event Description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
            <input placeholder="Themes (comma-separated)" value={form.themesText} onChange={(e) => setForm({ ...form, themesText: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />
            <input placeholder="Internal Admin Notes" value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white" />

            <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[#242C38]">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-white">
                <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" /> Upload Banner
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadEventAsset(f, "admin", "creative-tanks/events");
                    setForm({ ...form, bannerUrl: url });
                    showToast("Banner uploaded!");
                  }}
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={(e) => handleCreate(e, true)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white font-semibold"
                >
                  Save Draft
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white font-bold">
                  Create &amp; Publish Event
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
