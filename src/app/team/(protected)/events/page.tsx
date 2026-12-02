"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarRange,
  Users,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Loader2,
  Trophy,
} from "lucide-react";
import { fmtDate } from "@/components/events/event-types";

export default function TeamEventsPage() {
  const [data, setData] = useState<{ events: any[]; invitations: any[]; stats: any }>({
    events: [],
    invitations: [],
    stats: {},
  });
  const [tab, setTab] = useState<"active" | "upcoming" | "completed" | "all">("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/team/events");
      const j = await res.json();
      if (j.success) setData(j.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function respondInvitation(eventId: string, action: "accept" | "decline") {
    await fetch(`/api/team/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invitationAction: action }),
    });
    load();
  }

  const filtered = data.events.filter((e) => {
    if (tab === "active") return !e.isArchived && e.status === "ongoing";
    if (tab === "upcoming") return !e.isArchived && e.status === "upcoming";
    if (tab === "completed") return e.status === "completed";
    return !e.isArchived;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarRange className="w-6 h-6 text-[#FF6B2C]" /> My Events &amp; Hackathons
          </h1>
          <p className="text-xs text-slate-400">
            Access event workspaces where you are an authorized participant.
          </p>
        </div>
        <Link
          href="/team/events/archive"
          className="px-3.5 py-2 rounded-xl border border-white/10 bg-[#121720] text-xs font-semibold text-slate-200 hover:bg-white/5"
        >
          Event Archive ({data.stats?.archivedCount || 0})
        </Link>
      </div>

      {/* Pending Invitations */}
      {data.invitations.length > 0 && (
        <div className="rounded-2xl border border-[#FF6B2C]/35 bg-[#FF6B2C]/10 p-5 space-y-3">
          <div className="text-xs font-bold text-[#FF6B2C] uppercase tracking-wider">
            Pending Event Invitations ({data.invitations.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.invitations.map((inv) => (
              <div
                key={inv._id}
                className="rounded-xl bg-[#121720] border border-white/10 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-bold text-white">{inv.name}</div>
                  <div className="text-xs text-slate-400">
                    Role: <span className="text-[#FF6B2C]">{inv.myRole}</span> · {inv.organizer}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => respondInvitation(inv._id, "accept")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => respondInvitation(inv._id, "decline")}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 text-slate-300 text-xs inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Organize Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: "all", label: "All My Events" },
          { id: "active", label: `Active (${data.stats?.activeCount || 0})` },
          { id: "upcoming", label: `Upcoming (${data.stats?.upcomingCount || 0})` },
          { id: "completed", label: `Completed (${data.stats?.completedCount || 0})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-3.5 py-2 rounded-xl font-semibold border transition ${
              tab === t.id
                ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                : "bg-[#121720] text-slate-300 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12 text-xs text-slate-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#FF6B2C]" /> Loading your events...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-12 text-center text-xs text-slate-400">
          No events found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((ev) => (
            <Link
              key={ev._id}
              href={`/team/events/${ev._id}`}
              className="group rounded-2xl border border-white/10 bg-[#121720] p-5 hover:border-[#FF6B2C]/50 transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] font-semibold">
                    {ev.category}
                  </span>
                  <span className="uppercase px-2 py-0.5 rounded bg-white/5 text-slate-300">
                    {ev.status}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-white group-hover:text-[#FF6B2C] transition flex items-center justify-between gap-2">
                    <span className="truncate">{ev.name}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-500 group-hover:text-[#FF6B2C]" />
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{ev.organizer}</p>
                </div>

                <div className="rounded-xl bg-[#08090D] border border-white/10 p-3 text-xs space-y-1">
                  <div className="text-slate-400 text-[10px] uppercase">My Role</div>
                  <div className="font-bold text-[#FF6B2C]">{ev.myRole}</div>
                  <div className="text-[11px] text-slate-400">
                    Leader: <span className="text-slate-200">{ev.teamLeaderName}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Overall Progress</span>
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

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                <span>{ev.myPendingTasks} my pending tasks</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  {fmtDate(ev.submissionDeadline || ev.startDate)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
