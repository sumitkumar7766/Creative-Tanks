"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TrophyScene3D from "@/components/3d/TrophyScene3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { INITIAL_ACHIEVEMENTS } from "@/lib/seed-data";
import { Trophy, Award, Star, ArrowRight, Calendar, Users, ShieldCheck } from "lucide-react";

export default function AchievementsPage() {
  const [filter, setFilter] = useState("all");

  const categories = [
    { id: "all", label: "All Recognitions" },
    { id: "winner", label: "1st Place Winners" },
    { id: "grand_finalist", label: "Grand Finalists" },
    { id: "top_rank", label: "Top Rankings" },
  ];

  const filtered = INITIAL_ACHIEVEMENTS.filter((a) => {
    if (filter === "all") return true;
    return a.category === filter;
  });

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        {/* Header & 3D Centerpiece */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12 sm:mb-16">
          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
              <span className="text-[#FF6B35] font-black">//</span> Hackathon Victories & Recognitions
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              Proven Innovation Under Real-World Pressure.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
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

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                filter === c.id
                  ? "bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/30"
                  : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {filtered.map((ach) => (
            <div
              key={ach.slug}
              className="rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/50 p-6 sm:p-8 space-y-6 transition-all duration-300 flex flex-col justify-between group shadow-xl"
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
                  <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-[#FF6B35] transition-colors">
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
                  <span>Leader: {ach.teamLeader}</span>
                </div>

                <Link
                  href={`/achievements/${ach.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors"
                >
                  <span>View Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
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
