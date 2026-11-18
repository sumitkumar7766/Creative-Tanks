import React from "react";
import { getPublicAchievements } from "@/lib/data-provider";
import { Trophy, Plus, ExternalLink, Calendar, Users } from "lucide-react";



export default async function AdminAchievementsPage() {
  const achievements = await getPublicAchievements();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Hackathon & Awards CMS</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage published hackathon honors, competition details, and verified proof URLs.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#ff5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30">
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {achievements.map((ach) => (
          <div
            key={ach.slug}
            className="rounded-3xl bg-[#0E1015] border border-white/10 p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{ach.position}</span>
                </span>
                <span className="text-xs font-mono text-slate-400">{ach.year}</span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">{ach.title}</h3>
                <div className="text-xs text-slate-400 mt-0.5">{ach.organizer}</div>
              </div>

              {ach.prizeAmount && (
                <div className="text-xs font-bold text-[#FF6B35]">Prize: {ach.prizeAmount}</div>
              )}

              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                {ach.description}
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <a
                href={`/achievements/${ach.slug}`}
                target="_blank"
                className="text-xs text-[#FF6B35] font-bold flex items-center gap-1 hover:underline"
              >
                <span>View Public Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <span className="text-xs text-slate-400">Leader: {ach.teamLeader}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
