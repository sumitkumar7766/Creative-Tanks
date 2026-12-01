"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Calendar, Plus } from "lucide-react";

export default function AdminCalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [filterType, setFilterType] = useState("all");
  const [form, setForm] = useState({ title: "", eventType: "client_meeting", startDate: "", description: "" });

  const load = useCallback(() => {
    fetch("/api/admin/calendar")
      .then((r) => r.json())
      .then((j) => j.success && setEvents(j.data || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", eventType: "client_meeting", startDate: "", description: "" });
    load();
  };

  const filtered = events.filter((ev) => filterType === "all" || ev.eventType === filterType);
  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#FF6B2C]" /> Agency Operations Calendar
        </h1>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs"
        >
          <option value="all">All Event Types</option>
          <option value="project_deadline">Project Deadlines</option>
          <option value="milestone">Milestones</option>
          <option value="task_deadline">Task Deadlines</option>
          <option value="client_meeting">Client Meetings</option>
          <option value="hackathon">Hackathons</option>
          <option value="followup">Follow-ups</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onSubmit={addEvent} className="lg:col-span-4 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit">
          <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#FF6B2C]" /> Schedule Event</div>
          <input required placeholder="Event Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
          <select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} className={inputCls}>
            <option value="client_meeting">Client Meeting</option>
            <option value="project_deadline">Project Deadline</option>
            <option value="milestone">Milestone</option>
            <option value="followup">Follow-up</option>
          </select>
          <input required type="datetime-local" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputCls} />
          <input placeholder="Notes" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
          <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">Add Event</button>
        </form>

        <div className="lg:col-span-8 space-y-2.5">
          {filtered.map((ev) => (
            <div key={ev.id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between items-center text-xs">
              <div>
                <div className="text-[10px] font-mono uppercase text-[#FF6B2C]">{ev.eventType.replace("_", " ")}</div>
                <div className="font-bold text-white text-sm">{ev.title}</div>
                {ev.meta && <div className="text-[#8B96A5]">{ev.meta}</div>}
              </div>
              <span className="font-mono text-white shrink-0">{new Date(ev.date).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
