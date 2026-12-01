"use client";

import React, { useState } from "react";
import Link from "next/link";
import Card3D from "@/components/3d/Card3D";
import { ArrowRight, Search } from "lucide-react";

export default function ProjectsCatalogClient({ projects }: { projects: any[] }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const categories = [
    { id: "all", label: "All Projects" },
    { id: "product", label: "Our Products" },
    { id: "client", label: "Client Solutions" },
    { id: "innovation", label: "Innovations & IoT" },
    { id: "hackathon", label: "Hackathon Builds" },
  ];

  const filtered = projects.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch =
      !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.industry?.toLowerCase().includes(search.toLowerCase()) ||
      p.shortOverview?.toLowerCase().includes(search.toLowerCase()) ||
      p.technologies?.some((t: string) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10 p-4 rounded-3xl bg-[#0E1015]/90 border border-white/10 shadow-xl">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                activeCategory === c.id
                  ? "bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/30"
                  : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tech, industry, name..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B35]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-400 text-sm">
          No projects matched your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filtered.map((project) => {
            const statusBadges: Record<string, { label: string; color: string }> = {
              live: {
                label: "Live",
                color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
              },
              delivered: {
                label: "Delivered",
                color: "bg-amber-500/20 text-amber-400 border-amber-500/40",
              },
              in_development: {
                label: "In Development",
                color: "bg-blue-500/20 text-blue-400 border-blue-500/40",
              },
              prototype: {
                label: "Prototype",
                color: "bg-purple-500/20 text-purple-400 border-purple-500/40",
              },
              maintenance: {
                label: "Maintenance",
                color: "bg-cyan-500/20 text-cyan-400 border-cyan-500/40",
              },
            };
            const badge = statusBadges[project.status] || statusBadges.live;

            return (
              <Card3D key={project.slug} depth={15}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="block h-full rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/50 overflow-hidden transition-all duration-300 flex flex-col justify-between group shadow-xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E1015] via-transparent to-transparent opacity-90" />
                    <div className="absolute top-4 right-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border tracking-wider flex items-center gap-1.5 ${badge.color}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] sm:text-[11px] font-mono text-[#FF6B35] uppercase font-bold tracking-wider">
                        {project.industry}
                      </span>
                      <h2 className="text-xl font-bold text-white group-hover:text-[#FF6B35] transition-colors">
                        {project.title}
                      </h2>
                      <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                        {project.tagline || project.shortOverview}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies?.slice(0, 3).map((tech: string) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="w-8 h-8 rounded-full bg-white/5 group-hover:bg-[#FF6B35] text-slate-300 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </Card3D>
            );
          })}
        </div>
      )}
    </>
  );
}
