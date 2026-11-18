import React from "react";
import { getPublicProjects } from "@/lib/data-provider";
import { FolderGit2, Plus, ExternalLink, Eye, CheckCircle2 } from "lucide-react";



export default async function AdminProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Project Case Studies CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage public portfolio, client implementations, own products, and 3D assets.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#ff5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30">
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <div
            key={proj.slug}
            className="rounded-3xl bg-[#0E1015] border border-white/10 overflow-hidden flex flex-col justify-between"
          >
            <div className="aspect-[16/10] bg-slate-900 relative">
              <img
                src={proj.coverImage}
                alt={proj.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-black/60 backdrop-blur-md text-white border border-white/20">
                {proj.status}
              </div>
            </div>

            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono text-[#FF6B35] uppercase font-bold">
                  {proj.industry}
                </span>
                <h3 className="text-lg font-bold text-white">{proj.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                  {proj.tagline || proj.shortOverview}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <a
                  href={`/projects/${proj.slug}`}
                  target="_blank"
                  className="text-xs text-[#FF6B35] font-bold flex items-center gap-1 hover:underline"
                >
                  <span>Public View</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Public</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
