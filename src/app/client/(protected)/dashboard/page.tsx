"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  Bell,
  Calendar,
} from "lucide-react";

export default function ClientDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/dashboard")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setData(j.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-xs text-[#8B96A5]">Loading your project overview...</div>;
  }

  const summary = data?.summary || {};
  const projects = data?.projects || [];
  const updates = data?.approvedUpdates || [];
  const milestones = data?.upcomingMilestones || [];
  const actions = data?.pendingActions || [];
  const notifications = data?.notifications || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#F5F7FA]">
          Welcome back, {data?.client?.name}
        </h1>
        <p className="text-xs sm:text-sm text-[#8B96A5] mt-1">
          Here&apos;s an overview of your projects with Creative Tanks.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <FolderKanban className="w-3.5 h-3.5 text-[#FF6B2C]" /> Total Projects
          </div>
          <div className="text-2xl font-black mt-1">{summary.totalProjects || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Active Projects
          </div>
          <div className="text-2xl font-black mt-1">{summary.activeProjects || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Completed Projects
          </div>
          <div className="text-2xl font-black mt-1">{summary.completedProjects || 0}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
          <div className="text-[11px] text-[#8B96A5] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-[#FF6B2C]" /> Pending Client Actions
          </div>
          <div className="text-2xl font-black mt-1 text-[#FF6B2C]">
            {summary.pendingActionsCount || 0}
          </div>
        </div>
      </div>

      {/* Pending Actions */}
      {actions.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/40 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
            Action Required From You
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {actions.map((a: any, i: number) => (
              <Link
                key={i}
                href={a.link}
                className="p-3 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-white">{a.title}</span>
                <ArrowRight className="w-4 h-4 text-[#FF6B2C]" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Active Projects Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#8B96A5]">
          Your Projects
        </h2>
        {projects.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
            No projects have been assigned to your account yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p: any) => (
              <div
                key={p._id}
                className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-hidden flex flex-col justify-between"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-[#FF6B2C]">
                        {p.projectType?.replace("_", " ")} • {p.agencyStatus}
                      </span>
                      <h3 className="text-lg font-black text-white mt-0.5">{p.title}</h3>
                      {p.projectManagerName && (
                        <div className="text-[11px] text-[#8B96A5]">
                          PM: {p.projectManagerName}
                        </div>
                      )}
                    </div>
                    <span className="text-lg font-black text-[#FF6B2C]">
                      {p.calculatedProgress ?? 0}%
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#08090D] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#FF6B2C] to-[#FF9B45] transition-all"
                      style={{ width: `${p.calculatedProgress ?? 0}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#8B96A5]">
                    <div>
                      <span className="block text-[10px]">Current Milestone</span>
                      <strong className="text-[#F5F7FA]">{p.currentMilestone}</strong>
                    </div>
                    <div>
                      <span className="block text-[10px]">Next Milestone</span>
                      <strong className="text-[#F5F7FA]">{p.nextMilestone}</strong>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-[#0D1016] border-t border-[#242C38] flex items-center justify-between text-xs">
                  <span className="text-[#8B96A5]">
                    {p.estimatedCompletionDate
                      ? `Est: ${new Date(p.estimatedCompletionDate).toLocaleDateString()}`
                      : "Timeline in progress"}
                  </span>
                  <Link
                    href={`/client/projects/${p._id}`}
                    className="px-3.5 py-1.5 rounded-lg bg-[#FF6B2C] text-white font-bold inline-flex items-center gap-1"
                  >
                    <span>View Project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Grid: Approved Updates + Upcoming Milestones + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5]">
            Recent Approved Updates
          </h3>
          {updates.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No approved updates published yet.</p>
          ) : (
            <div className="space-y-2.5">
              {updates.map((u: any) => (
                <div key={u._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>{u.projectTitle}</span>
                    <span className="text-[#FF6B2C]">{u.progressPercent}%</span>
                  </div>
                  <p className="text-[#8B96A5]">{u.completedWork || u.workedOn}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#FF6B2C]" /> Upcoming Milestones
          </h3>
          {milestones.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No upcoming milestones scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {milestones.map((m: any) => (
                <div key={m._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs flex justify-between">
                  <div>
                    <div className="font-bold text-white">{m.name}</div>
                    <div className="text-[10px] text-[#8B96A5]">{m.status}</div>
                  </div>
                  <span className="text-[10px] font-mono text-[#FF6B2C]">
                    {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : "TBD"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5] flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-[#FF6B2C]" /> Notifications
          </h3>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">All caught up!</p>
          ) : (
            <div className="space-y-2">
              {notifications.slice(0, 5).map((n: any) => (
                <Link
                  key={n._id}
                  href={n.link || "/client/notifications"}
                  className="block p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs hover:border-[#FF6B2C]/50"
                >
                  <div className="font-semibold text-white">{n.title}</div>
                  <div className="text-[11px] text-[#8B96A5] truncate">{n.message}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
