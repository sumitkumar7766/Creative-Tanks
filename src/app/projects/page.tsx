import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Card3D from "@/components/3d/Card3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { getPublicProjects } from "@/lib/data-provider";
import { ArrowRight, Sparkles, ExternalLink, Code2 } from "lucide-react";

export const metadata = {
  title: "Projects & Portfolio | Creative Tanks",
  description:
    "Explore real-world client platforms, proprietary products, and hackathon-winning software built by Creative Tanks.",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5 mb-2">
            <span className="text-[#FF6B35] font-black">//</span> Case Studies & Showcase
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Real-World Solutions. Real Impact.
          </h1>
          <p className="text-base text-slate-300 mt-3 leading-relaxed">
            From rural commerce marketplaces and IoT CleanTech platforms to spatial 3D WebGL land
            registries, discover how we turn complex technical challenges into scalable products.
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => {
            const statusBadges: Record<string, { label: string; color: string }> = {
              live: { label: "Live", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" },
              delivered: { label: "Delivered", color: "bg-amber-500/20 text-amber-400 border-amber-500/40" },
              in_development: { label: "In Development", color: "bg-blue-500/20 text-blue-400 border-blue-500/40" },
              prototype: { label: "Prototype", color: "bg-purple-500/20 text-purple-400 border-purple-500/40" },
            };
            const badge = statusBadges[project.status] || statusBadges.live;

            return (
              <Card3D key={project.slug} depth={16}>
                <a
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
                      <span className="text-[11px] font-mono text-[#FF6B35] uppercase font-bold tracking-wider">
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

                      <div className="w-8 h-8 rounded-full bg-white/5 group-hover:bg-[#FF6B35] text-slate-300 group-hover:text-white flex items-center justify-center transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </a>
              </Card3D>
            );
          })}
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
