"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckSquare, ArrowRight, Search, Sparkles, AlertCircle } from "lucide-react";

const STATUSES = ["All", "Assigned", "To Do", "In Progress", "Under Review", "Revision Required", "Blocked", "Completed"];

export default function TeamTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [eventTasks, setEventTasks] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/team/tasks", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/team/dashboard", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([taskRes, dashRes]) => {
        if (taskRes.success) setTasks(taskRes.data || []);
        else setError(taskRes.error || "Failed to load tasks.");
        if (dashRes.success) setEventTasks(dashRes.data?.eventTasks || []);
      })
      .catch(() => setError("Network error while loading tasks."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filter !== "All" && t.status !== filter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${t.title} ${t.projectTitle || ""} ${t.priority || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-[#FF6B2C]" /> My Tasks
        </h1>

        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks or projects..."
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs text-white focus:outline-none focus:border-[#FF6B2C]"
          />
        </div>
      </div>

      {eventTasks.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FF6B2C]" /> Open Event Tasks ({eventTasks.length})
            </span>
            <Link href="/team/events" className="text-xs font-bold text-[#FF6B2C] hover:underline">
              Open My Events
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {eventTasks.slice(0, 4).map((et: any) => (
              <Link
                key={et._id}
                href={`/team/events/${et.eventId}`}
                className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/50 flex justify-between items-center text-xs"
              >
                <div className="min-w-0 pr-2">
                  <div className="font-bold text-white truncate">{et.title}</div>
                  <div className="text-[11px] text-[#8B96A5] truncate">{et.eventName}</div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold shrink-0">
                  {et.status}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
              filter === s
                ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                : "bg-[#121720] text-[#8B96A5] border-[#242C38] hover:text-white"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-2">
          <CheckSquare className="w-8 h-8 text-[#FF6B2C] mx-auto" />
          <div className="font-bold text-sm text-white">No project tasks match</div>
          <p className="text-xs text-[#8B96A5]">
            {tasks.length === 0
              ? "You have no project tasks assigned yet."
              : "Try clearing your search or selecting the All status filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <Link
              key={t._id}
              href={`/team/tasks/${t._id}`}
              className="block p-4 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 transition-all"
            >
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h2 className="font-bold text-sm text-white">{t.title}</h2>
                  <p className="text-xs text-[#8B96A5] mt-0.5">
                    {t.projectTitle || "Agency Project"} • {t.priority} Priority • {t.progress}% complete
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold">
                    {t.status}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#8B96A5]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
