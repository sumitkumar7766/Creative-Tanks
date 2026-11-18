import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TrophyScene3D from "@/components/3d/TrophyScene3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { getPublicAchievements } from "@/lib/data-provider";
import { Trophy, Award, Star, ArrowRight, ExternalLink, Calendar, Users } from "lucide-react";

export const metadata = {
  title: "Hackathon Achievements & Awards | Creative Tanks",
  description:
    "National hackathon championships, grand finalist titles, and recognized technical innovation by the Creative Tanks engineering team.",
};

export default async function AchievementsPage() {
  const achievements = await getPublicAchievements();

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        {/* Header & 3D Centerpiece */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
              <span className="text-[#FF6B35] font-black">//</span> Hackathon Victories & Recognitions
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              Proven Innovation Under Real-World Pressure.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
              We compete at the highest tier of national technology hackathons—engineering working
              hardware and software solutions in 48-hour sprints and taking top honors against hundreds
              of elite engineering teams.
            </p>
          </div>

          <div className="lg:col-span-4 flex items-center justify-center">
            <div className="relative w-full max-w-[280px]">
              <TrophyScene3D />
            </div>
          </div>
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {achievements.map((ach) => (
            <div
              key={ach.slug}
              className="rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/50 p-8 space-y-6 transition-all duration-300 flex flex-col justify-between group shadow-xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>{ach.position}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {ach.year}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white group-hover:text-[#FF6B35] transition-colors">
                    {ach.title}
                  </h2>
                  <div className="text-xs font-semibold text-slate-400 mt-1">
                    Organized by: <span className="text-slate-200">{ach.organizer}</span>
                  </div>
                </div>

                {ach.prizeAmount && (
                  <div className="inline-block px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-[#FF6B35]">
                    Prize: {ach.prizeAmount}
                  </div>
                )}

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                  {ach.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {ach.technologies?.map((tech: string) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono text-slate-300 border border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>Team Leader: {ach.teamLeader}</span>
                </div>

                <a
                  href={`/achievements/${ach.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors"
                >
                  <span>View Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
