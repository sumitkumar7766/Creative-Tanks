"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Archive, RotateCcw, ArrowLeft, Search, Trophy } from "lucide-react";
import { useToast } from "@/components/admin/ToastContext";
import { EVENT_CATEGORIES, fmtDate } from "@/components/events/event-types";

export default function AdminEventsArchivePage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadArchive = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ archived: "true", category, search });
      const res = await fetch(`/api/admin/events?${qs.toString()}`);
      const j = await res.json();
      if (j.success) setEvents(j.data.events || []);
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const t = setTimeout(() => loadArchive(), 200);
    return () => clearTimeout(t);
  }, [loadArchive]);

  async function restoreEvent(eventId: string) {
    const res = await fetch(`/api/admin/events/${eventId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: false }),
    });
    const j = await res.json();
    if (j.success) {
      showToast("Event restored from archive!");
      loadArchive();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/events" className="text-xs text-[#8B96A5] hover:text-white inline-flex items-center gap-1 mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Events Dashboard
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Archive className="w-6 h-6 text-[#FF6B2C]" /> Past Event Archive
          </h1>
          <p className="text-xs text-[#8B96A5]">
            Searchable read-only history of completed &amp; archived events. Restore any event anytime.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search archive by event, organizer, year, team member..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs text-white"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-[#121720] border border-[#242C38] px-3 py-2 text-xs text-white"
        >
          <option value="all">All Categories</option>
          {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-12 text-center text-xs text-slate-400">
          Loading archive...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-12 text-center text-xs text-slate-400">
          No archived events yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => (
            <div key={ev._id} className="rounded-2xl border border-[#242C38] bg-[#121720] p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">{ev.name}</div>
                  <div className="text-xs text-[#8B96A5]">{ev.organizer} · {ev.category} ({ev.eventYear})</div>
                </div>
                {ev.resultSummary?.resultStatus && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                    <Trophy className="w-3 h-3" /> {ev.resultSummary.resultStatus}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                Archived: {fmtDate(ev.archivedAt || ev.updatedAt)} · Team: {ev.teamCount} members
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#242C38] text-xs">
                <Link href={`/admin/events/${ev._id}`} className="text-[#FF6B2C] font-semibold hover:underline">
                  Inspect Historical Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => restoreEvent(ev._id)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-bold"
                >
                  <RotateCcw className="w-3 h-3" /> Restore
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
