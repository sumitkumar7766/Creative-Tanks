"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckSquare, Clock, AlertTriangle, CheckCircle2, FolderKanban, ArrowRight } from "lucide-react";

export default function TeamDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/team/dashboard")
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-xs text-[#8B96A5]">Loading team workspace...</div>;

  const s = data?.summary || {};
  const tasks = data?.tasks || [];
  const projects = data?.projects || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">Welcome back, {data?.member?.name}</h1>
          <p className="text-xs text-[#8B96A5]">
            {data?.member?.designation} • Availability:{" "}
            <strong className="text-[#FF6B2C] uppercase">{s.availabilityStatus}</strong>
          </p>
        </div>
        <Link href="/team/tasks" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
          Open My Tasks
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF6B2C]" /> Today&apos;s Tasks
          </div>
          <div className="text-2xl font-black mt-1">{s.todaysTasks || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 text-amber-400" /> Pending Tasks
          </div>
          <div className="text-2xl font-black mt-1">{s.pendingTasks || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" /> Overdue
          </div>
          <div className="text-2xl font-black mt-1 text-red-400">{s.overdueTasks || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Completed
          </div>
          <div className="text-2xl font-black mt-1">{s.completedTasks || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <FolderKanban className="w-3.5 h-3.5 text-[#FF6B2C]" /> Active Projects
          </div>
          <div className="text-2xl font-black mt-1">{s.activeProjects || 0}</div>
        </div>
      </div>

      {/* Tasks & Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5]">Priority Tasks</h2>
            <Link href="/team/tasks" className="text-xs text-[#FF6B2C] font-semibold">View All →</Link>
          </div>
          {tasks.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No tasks assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {tasks.slice(0, 6).map((t: any) => (
                <Link
                  key={t._id}
                  href={`/team/tasks/${t._id}`}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{t.title}</div>
                    <div className="text-[10px] text-[#8B96A5]">
                      {t.projectTitle} • {t.priority}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold">
                    {t.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5]">Assigned Projects</h2>
            <Link href="/team/projects" className="text-xs text-[#FF6B2C] font-semibold">All Projects →</Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No projects assigned yet.</p>
          ) : (
            <div className="space-y-2">
              {projects.map((p: any) => (
                <Link
                  key={p._id}
                  href={`/team/projects/${p._id}`}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{p.title}</div>
                    <div className="text-[10px] text-[#8B96A5]">{p.agencyStatus}</div>
                  </div>
                  <span className="font-bold text-[#FF6B2C] flex items-center gap-1">
                    {p.calculatedProgress ?? 0}% <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
