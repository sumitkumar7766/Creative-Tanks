"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import { AlertTriangle, Plus } from "lucide-react";

export default function AdminTasksPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState({ title: "", projectId: "", priority: "Normal", dueDate: "", assignedTo: [] as string[], clientVisible: false });

  const load = useCallback(() => {
    fetch("/api/admin/tasks")
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const tasks = data?.tasks || [];
  const projects = data?.projects || [];
  const workload = data?.workload || [];

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    if (j.success) {
      showToast("Task assigned");
      setForm({ title: "", projectId: "", priority: "Normal", dueDate: "", assignedTo: [], clientVisible: false });
      load();
    } else showToast(j.error || "Failed", "error");
  };

  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black">Tasks & Team Capacity</h1>
        <p className="text-xs text-[#8B96A5]">Assign tasks, review submissions, and monitor team member overload.</p>
      </div>

      {/* Team Workload Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {workload.map((w: any) => (
          <div key={w.memberId} className={`p-4 rounded-2xl border ${w.overloaded ? "bg-red-500/10 border-red-500/40" : "bg-[#121720] border-[#242C38]"}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="text-xs font-bold text-white">{w.name}</div>
                <div className="text-[10px] text-[#8B96A5]">{w.designation}</div>
              </div>
              {w.overloaded && <AlertTriangle className="w-4 h-4 text-red-400" />}
            </div>
            <div className="mt-2 text-xs text-[#8B96A5]">
              Active: <strong className="text-white">{w.activeTasks}</strong> / {w.maxActiveTasks} • Overdue:{" "}
              <strong className={w.overdueTasks > 0 ? "text-red-400" : "text-white"}>{w.overdueTasks}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={createTask} className="lg:col-span-4 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit">
          <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#FF6B2C]" /> Assign New Task</div>
          <input required placeholder="Task Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
          <select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className={inputCls}>
            <option value="">Select Project *</option>
            {projects.map((p: any) => <option key={p._id} value={p._id}>{p.title}</option>)}
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={inputCls}>
            {["Low", "Normal", "High", "Urgent"].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputCls} />
          <div className="space-y-1">
            {workload.map((w: any) => (
              <label key={w.memberId} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.assignedTo.includes(w.memberId)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        assignedTo: e.target.checked
                          ? [...form.assignedTo, w.memberId]
                          : form.assignedTo.filter((x) => x !== w.memberId),
                      })
                    }
                  />
                  {w.name}
                </span>
                <span className="text-[#8B96A5]">{w.activeTasks} tasks</span>
              </label>
            ))}
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">Assign Task</button>
        </form>

        <div className="lg:col-span-8 space-y-2.5">
          {tasks.map((t: any) => (
            <div key={t._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-2 text-xs">
              <div>
                <div className="text-[10px] font-mono text-[#FF6B2C]">{t.projectTitle} • {t.priority}</div>
                <div className="font-bold text-white text-sm">{t.title}</div>
                <div className="text-[#8B96A5]">Assignees: {t.assignedNames?.join(", ") || "Unassigned"}</div>
              </div>
              <select
                value={t.status}
                onChange={async (e) => {
                  await fetch(`/api/admin/tasks/${t._id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: e.target.value }),
                  });
                  load();
                }}
                className="px-2.5 py-1.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs"
              >
                {["Assigned", "To Do", "In Progress", "Under Review", "Revision Required", "Completed", "Blocked"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
