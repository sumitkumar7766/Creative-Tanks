"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import ClientProjectNav from "@/components/client/ClientProjectNav";

export default function ClientProjectMilestonesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [milestones, setMilestones] = useState<any[]>([]);
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const load = useCallback(() => {
    fetch(`/api/client/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setMilestones(j.data?.milestones || []));
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (milestoneId: string, decision: "approved" | "rejected" | "revision_requested") => {
    await fetch(`/api/client/projects/${projectId}/milestones/${milestoneId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, comment: commentMap[milestoneId] || "" }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <ClientProjectNav projectId={projectId} />
      <h1 className="text-xl font-black">Project Milestones</h1>
      <div className="space-y-3">
        {milestones.map((m) => (
          <div key={m._id} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-[#FF6B2C] font-bold">Sequence #{m.sequence} • Weight {m.weight}%</div>
                <h3 className="text-base font-bold text-white">{m.name}</h3>
                <p className="text-xs text-[#8B96A5] mt-1">{m.description}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0D1016] border border-[#242C38] text-xs font-bold text-[#FF6B2C]">
                {m.status}
              </span>
            </div>

            {m.status === "Awaiting Client Approval" && (
              <div className="pt-3 border-t border-[#242C38] space-y-2">
                <input
                  placeholder="Optional approval or revision comment..."
                  value={commentMap[m._id] || ""}
                  onChange={(e) => setCommentMap({ ...commentMap, [m._id]: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => decide(m._id, "approved")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                  >
                    Approve Milestone
                  </button>
                  <button
                    onClick={() => decide(m._id, "revision_requested")}
                    className="px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
                  >
                    Request Revisions
                  </button>
                  <button
                    onClick={() => decide(m._id, "rejected")}
                    className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
