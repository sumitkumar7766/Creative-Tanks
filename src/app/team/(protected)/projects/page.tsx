"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FolderKanban, ArrowRight, AlertCircle } from "lucide-react";

export default function TeamProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("/api/team/projects", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setProjects(d.data || []);
        else setError(d.error || "Failed to load projects.");
      })
      .catch(() => setError("Network error while loading projects."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <FolderKanban className="w-6 h-6 text-[#FF6B2C]" /> My Projects
        </h1>
        <p className="text-xs text-[#8B96A5] mt-1">
          Submit daily progress logs, upload internal deliverables, and track project milestones.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-2">
          <FolderKanban className="w-8 h-8 text-[#FF6B2C] mx-auto" />
          <div className="font-bold text-sm text-white">No projects assigned yet</div>
          <p className="text-xs text-[#8B96A5]">
            Once an Admin assigns you to a client or internal product project, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <Link
              key={p._id}
              href={`/team/projects/${p._id}`}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 space-y-3 transition-colors"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h2 className="font-bold text-base text-white">{p.title}</h2>
                  <p className="text-xs text-[#8B96A5]">{p.status}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#FF6B2C] shrink-0" />
              </div>
              <div className="w-full h-2 rounded-full bg-[#1C2330] overflow-hidden">
                <div className="h-full bg-[#FF6B2C]" style={{ width: `${p.calculatedProgress ?? 0}%` }} />
              </div>
              <div className="text-xs text-[#8B96A5] flex justify-between">
                <span>Progress: {p.calculatedProgress ?? 0}%</span>
                <span>
                  {p.targetDeliveryDate ? `Target ${new Date(p.targetDeliveryDate).toLocaleDateString()}` : "Active"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
