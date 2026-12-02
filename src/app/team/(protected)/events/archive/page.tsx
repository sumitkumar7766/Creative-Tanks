"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Archive, ArrowLeft, Search, Trophy } from "lucide-react";
import { EVENT_CATEGORIES, fmtDate } from "@/components/events/event-types";

export default function TeamEventsArchivePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const loadArchive = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ archived: "true", category, search });
      const res = await fetch(`/api/team/events?${qs.toString()}`);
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

  return (
    <div className="space-y-6">
      <div>
        <Link href="/team/events" className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 mb-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Events
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
          <Archive className="w-6 h-6 text-[#FF6B2C]" /> My Event Archive
        </h1>
        <p className="text-xs text-slate-400">
          Historical record of completed and archived events you participated in.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search archive..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#121720] border border-white/10 text-xs text-white"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white"
        >
          <option value="all">All Categories</option>
          {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-12 text-center text-xs text-slate-400">
          Loading archived events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-12 text-center text-xs text-slate-400">
          No archived events found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.map((ev) => (
            <Link
              key={ev._id}
              href={`/team/events/${ev._id}`}
              className="rounded-2xl border border-white/10 bg-[#121720] p-5 hover:border-[#FF6B2C]/40 transition space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-white">{ev.name}</div>
                  <div className="text-xs text-slate-400">{ev.organizer} · {ev.myRole}</div>
                </div>
                {ev.resultSummary?.resultStatus && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px]">
                    <Trophy className="w-3 h-3" /> {ev.resultSummary.resultStatus}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                Completed / Archived: {fmtDate(ev.archivedAt || ev.endDate)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
