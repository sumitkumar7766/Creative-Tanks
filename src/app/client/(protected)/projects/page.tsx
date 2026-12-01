"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ClientProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/projects")
      .then((r) => r.json())
      .then((j) => j.success && setProjects(j.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black">My Projects</h1>
        <p className="text-xs text-[#8B96A5]">
          Live progress, milestones, approved deliverables, and feedback for your assigned projects.
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-xs text-[#8B96A5]">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#121720] border border-[#242C38] text-center text-xs text-[#8B96A5]">
          No projects assigned to your account yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div
              key={p._id}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#FF6B2C]">
                    {p.agencyStatus}
                  </span>
                  <h2 className="text-lg font-bold mt-0.5">{p.title}</h2>
                </div>
                <span className="text-base font-black text-[#FF6B2C]">{p.calculatedProgress ?? 0}%</span>
              </div>
              <p className="text-xs text-[#8B96A5] line-clamp-2">{p.shortOverview}</p>
              <div className="w-full h-2 rounded-full bg-[#08090D] overflow-hidden">
                <div
                  className="h-full bg-[#FF6B2C]"
                  style={{ width: `${p.calculatedProgress ?? 0}%` }}
                />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#242C38] text-xs">
                <span className="text-[#8B96A5]">{p.progressBasis || "Tracked progress"}</span>
                <Link
                  href={`/client/projects/${p._id}`}
                  className="text-[#FF6B2C] font-bold inline-flex items-center gap-1"
                >
                  Open Portal <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
