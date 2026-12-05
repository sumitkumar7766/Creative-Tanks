"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

const FILTERS = ["All", "Task", "Event", "Event Task", "Project", "Hackathon", "Schedule"] as const;

export default function TeamCalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [hideCompleted, setHideCompleted] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/team/calendar", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setEvents(d.data || []);
        } else {
          setError(d.error || "Failed to load calendar.");
        }
      })
      .catch(() => setError("Network error while loading calendar."))
      .finally(() => setLoading(false));
  }, []);

  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (typeFilter !== "All" && ev.type !== typeFilter) return false;
      if (hideCompleted && ev.completed) return false;
      return true;
    });
  }, [events, typeFilter, hideCompleted]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-[#FF6B2C]" /> Team Calendar & Deadlines
          </h1>
          <p className="text-xs text-[#8B96A5] mt-1">
            Unified timeline across your project tasks, active events, hackathons, and scheduled meetings.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#8B96A5] cursor-pointer select-none bg-[#121720] border border-[#242C38] px-3 py-1.5 rounded-xl">
          <input
            type="checkbox"
            checked={hideCompleted}
            onChange={(e) => setHideCompleted(e.target.checked)}
            className="accent-[#FF6B2C]"
          />
          Hide Completed
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setTypeFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              typeFilter === f
                ? "bg-[#FF6B2C] text-white"
                : "bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse flex justify-between"
            >
              <div className="space-y-2 w-1/2">
                <div className="h-4 bg-[#1E2633] rounded w-2/3" />
                <div className="h-3 bg-[#1E2633] rounded w-1/3" />
              </div>
              <div className="h-6 w-20 bg-[#1E2633] rounded-lg" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-2">
          <CalendarIcon className="w-8 h-8 text-[#FF6B2C] mx-auto" />
          <p className="text-sm font-bold text-white">No upcoming deadlines or events</p>
          <p className="text-xs text-[#8B96A5]">
            {events.length > 0
              ? "Try switching filters or showing completed items."
              : "Deadlines from assigned tasks, projects, and active events will appear here automatically."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ev) => {
            const d = new Date(ev.date);
            const itemDay = new Date(d);
            itemDay.setHours(0, 0, 0, 0);
            const isToday = itemDay.getTime() === todayStart;
            const isOverdue = !ev.completed && itemDay.getTime() < todayStart;

            const inner = (
              <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/40 transition-colors flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-start gap-3">
                  <div className="text-center min-w-[48px] px-2 py-1.5 rounded-xl bg-[#0D1016] border border-[#242C38]">
                    <div className="text-[10px] uppercase font-bold text-[#FF6B2C]">
                      {d.toLocaleDateString("en-IN", { month: "short" })}
                    </div>
                    <div className="text-base font-black text-white leading-tight">
                      {d.getDate()}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">{ev.title}</span>
                      {isOverdue && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-red-500/15 text-red-400 font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Overdue
                        </span>
                      )}
                      {isToday && !ev.completed && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                          Due Today
                        </span>
                      )}
                      {ev.completed && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Done
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#8B96A5]">
                      {ev.subtitle ? `${ev.subtitle} • ` : ""}
                      {d.toLocaleDateString("en-IN", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-[#0D1016] border border-[#242C38] text-[#FF6B2C] font-bold">
                    {ev.type}
                  </span>
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-[#0D1016] text-[#CBD5E1] capitalize font-semibold">
                    {ev.badge}
                  </span>
                  {ev.href && <ArrowUpRight className="w-4 h-4 text-[#8B96A5]" />}
                </div>
              </div>
            );

            return ev.href ? (
              <Link key={ev.id} href={ev.href} className="block">
                {inner}
              </Link>
            ) : (
              <div key={ev.id}>{inner}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
