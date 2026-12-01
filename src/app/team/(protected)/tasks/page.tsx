"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function TeamTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  useEffect(() => {
    fetch("/api/team/tasks")
      .then((r) => r.json())
      .then((j) => j.success && setTasks(j.data || []));
  }, []);

  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const projectTitles = Array.from(new Set(tasks.map((t) => t.projectTitle).filter(Boolean)));

  const filtered = tasks.filter((t) => {
    if (projectFilter !== "all" && t.projectTitle !== projectFilter) return false;
    if (filter === "today") return t.status !== "Completed" && t.dueDate && new Date(t.dueDate) <= endOfToday;
    if (filter === "upcoming") return t.status !== "Completed" && t.dueDate && new Date(t.dueDate) > endOfToday;
    if (filter === "overdue") return t.status !== "Completed" && t.dueDate && new Date(t.dueDate) < now;
    if (filter === "in_progress") return t.status === "In Progress";
    if (filter === "completed") return t.status === "Completed";
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black">My Assigned Tasks</h1>
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs"
        >
          <option value="all">All Projects</option>
          {projectTitles.map((pt) => (
            <option key={pt} value={pt}>{pt}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["all", "All"],
          ["today", "Today"],
          ["upcoming", "Upcoming"],
          ["overdue", "Overdue"],
          ["in_progress", "In Progress"],
          ["completed", "Completed"],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              filter === k ? "bg-[#FF6B2C] text-white" : "bg-[#121720] border border-[#242C38] text-[#8B96A5]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-center text-xs text-[#8B96A5]">
          No tasks match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((t) => (
            <Link
              key={t._id}
              href={`/team/tasks/${t._id}`}
              className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] space-y-2 transition-all"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="text-[10px] font-mono text-[#FF6B2C]">{t.projectTitle}</div>
                  <h2 className="text-sm font-bold text-white">{t.title}</h2>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#0D1016] border border-[#242C38] text-[10px] font-bold">
                  {t.priority}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#08090D] overflow-hidden">
                <div className="h-full bg-[#FF6B2C]" style={{ width: `${t.progress || 0}%` }} />
              </div>
              <div className="flex justify-between text-[11px] text-[#8B96A5]">
                <span>Status: <strong className="text-white">{t.status}</strong></span>
                <span>{t.dueDate ? `Due ${new Date(t.dueDate).toLocaleDateString()}` : "No due date"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
