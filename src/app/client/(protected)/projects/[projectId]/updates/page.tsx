"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ClientProjectNav from "@/components/client/ClientProjectNav";

export default function ClientProjectUpdatesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [data, setData] = useState<any>(null);
  const [viewMode, setViewMode] = useState<"timeline" | "list" | "milestone">("timeline");

  useEffect(() => {
    fetch(`/api/client/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data));
  }, [projectId]);

  const activities = data?.activities || [];
  const updates = data?.updates || [];
  const milestones = data?.milestones || [];

  return (
    <div className="space-y-5">
      <ClientProjectNav projectId={projectId} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black">Approved Updates & Project Timeline</h1>
        <div className="flex gap-1.5 bg-[#121720] p-1 rounded-xl border border-[#242C38]">
          {(["timeline", "list", "milestone"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setViewMode(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                viewMode === m ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {viewMode === "milestone" ? (
        <div className="space-y-3">
          {milestones.map((m: any) => (
            <div key={m._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between text-xs">
              <div>
                <div className="font-bold text-white">{m.name}</div>
                <div className="text-[#8B96A5]">{m.description}</div>
              </div>
              <span className="text-[#FF6B2C] font-bold">{m.status}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className={viewMode === "timeline" ? "border-l-2 border-[#FF6B2C]/40 pl-5 space-y-4" : "space-y-3"}>
          {activities.map((a: any) => (
            <div key={a._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-bold text-white">{a.title}</span>
                <span className="text-[11px] text-[#8B96A5]">{new Date(a.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-[#8B96A5]">{a.summary}</p>
            </div>
          ))}
          {updates.map((u: any) => (
            <div key={u._id} className="p-4 rounded-2xl bg-[#121720] border border-emerald-500/30 text-xs space-y-1">
              <div className="flex justify-between font-bold text-emerald-300">
                <span>Approved Progress Report ({u.progressPercent}%)</span>
                <span>{new Date(u.date).toLocaleDateString()}</span>
              </div>
              <p className="text-white">{u.completedWork || u.workedOn}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
