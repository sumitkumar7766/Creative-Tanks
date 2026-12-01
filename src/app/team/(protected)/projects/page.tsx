"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function TeamProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/team/projects")
      .then((r) => r.json())
      .then((j) => j.success && setProjects(j.data || []));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-black">Assigned Projects</h1>
      {projects.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
          You are not assigned to any projects yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link
              key={p._id}
              href={`/team/projects/${p._id}`}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] space-y-3"
            >
              <div className="flex justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#FF6B2C]">{p.agencyStatus}</span>
                  <h2 className="text-base font-bold text-white">{p.title}</h2>
                </div>
                <span className="font-black text-[#FF6B2C]">{p.calculatedProgress ?? 0}%</span>
              </div>
              <p className="text-xs text-[#8B96A5] line-clamp-2">{p.shortOverview}</p>
              <div className="text-xs font-bold text-[#FF6B2C] flex items-center gap-1">
                Submit Daily Report & Open <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
