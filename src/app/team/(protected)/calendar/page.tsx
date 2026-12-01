"use client";

import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

export default function TeamCalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    fetch("/api/team/calendar")
      .then((r) => r.json())
      .then((j) => j.success && setEvents(j.data || []));
  }, []);

  const filtered = events.filter((e) => typeFilter === "all" || e.eventType === typeFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#FF6B2C]" /> My Schedule & Deadlines
        </h1>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs"
        >
          <option value="all">All Event Types</option>
          <option value="task_deadline">Task Deadlines</option>
          <option value="project_deadline">Project Targets</option>
          <option value="hackathon">Hackathons</option>
          <option value="client_meeting">Meetings</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
          No upcoming deadlines or events scheduled.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ev) => (
            <div key={ev.id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between items-center text-xs">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#FF6B2C]">
                  {ev.eventType.replace("_", " ")}
                </span>
                <div className="font-bold text-white text-sm">{ev.title}</div>
                {ev.meta && <div className="text-[#8B96A5]">{ev.meta}</div>}
              </div>
              <span className="font-mono text-xs text-white shrink-0">
                {new Date(ev.date).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
