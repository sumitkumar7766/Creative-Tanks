"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ClientProjectNav from "@/components/client/ClientProjectNav";

export default function ClientProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/client/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setTasks(j.data?.tasks || []))
      .finally(() => setLoading(false));
  }, [projectId]);

  return (
    <div className="space-y-5">
      <ClientProjectNav projectId={projectId} />
      <h1 className="text-xl font-black">Client-Visible Tasks</h1>
      {loading ? (
        <div className="text-xs text-[#8B96A5]">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
          No client-visible tasks published for this project yet.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-bold text-white text-sm">{t.title}</div>
                <div className="text-[#8B96A5] mt-0.5">{t.description}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-[#0D1016] border border-[#242C38] text-[#FF6B2C] font-bold">
                  {t.status}
                </span>
                <span className="font-mono font-bold">{t.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
