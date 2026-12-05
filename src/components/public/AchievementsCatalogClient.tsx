"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trophy, ArrowRight, Calendar, Users } from "lucide-react";
import {
  CreateShareCardButton,
  ShareCardMemberInfo,
} from "@/components/shared/SocialAchievementCardModal";

export default function AchievementsCatalogClient({
  achievements,
  teamMembers = [],
}: {
  achievements: any[];
  teamMembers?: any[];
}) {
  const [filter, setFilter] = useState("all");

  const findMemberProfile = (nameOrId: string) => {
    const norm = String(nameOrId || "")
      .trim()
      .toLowerCase();
    return teamMembers.find(
      (tm) =>
        tm._id === nameOrId ||
        String(tm.name || "")
          .trim()
          .toLowerCase() === norm ||
        String(tm.username || "")
          .trim()
          .toLowerCase() === norm,
    );
  };

  const categories = [
    { id: "all", label: "All Recognitions" },
    { id: "winner", label: "1st Place Winners" },
    { id: "grand_finalist", label: "Grand Finalists" },
    { id: "top_rank", label: "Top Rankings" },
    { id: "innovation_award", label: "Innovation Awards" },
  ];

  const resolveAchievementMembers = (ach: any): ShareCardMemberInfo[] => {
    const rawNames = Array.from(
      new Set([ach.teamLeader, ...(ach.teamMembers || [])].filter(Boolean))
    );
    const byId = new Map<string, ShareCardMemberInfo>();
    for (const id of ach.teamMemberIds || []) {
      const prof = findMemberProfile(id);
      if (prof) {
        byId.set(prof._id, {
          id: prof._id,
          name: prof.name,
          username: prof.username,
          designation: prof.designation,
          avatar: prof.avatar,
          profileUrl: `/team/${prof.username || prof._id}`,
          isLeader: prof.name === ach.teamLeader,
        });
      }
    }
    for (const nm of rawNames) {
      const prof = findMemberProfile(nm);
      if (prof) {
        byId.set(prof._id, {
          id: prof._id,
          name: prof.name,
          username: prof.username,
          designation: prof.designation,
          avatar: prof.avatar,
          profileUrl: `/team/${prof.username || prof._id}`,
          isLeader: nm === ach.teamLeader || prof.name === ach.teamLeader,
        });
      }
    }
    const matchedLower = new Set(
      Array.from(byId.values()).map((m) => m.name.trim().toLowerCase())
    );
    const unmatched: ShareCardMemberInfo[] = rawNames
      .filter((n) => !matchedLower.has(String(n).trim().toLowerCase()))
      .map((name) => ({ name: String(name), isLeader: name === ach.teamLeader }));
    return [...Array.from(byId.values()), ...unmatched];
  };

  const filtered = achievements.filter((a) => {
    if (filter === "all") return true;
    return a.category === filter;
  });

  return (
    <>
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
                  Organized by:{" "}
                  <span className="text-slate-200">{ach.organizer}</span>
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
              <div className="flex flex-wrap items-center gap-1.5">
                {(ach.teamMembers || []).slice(0, 4).map((mName: string) => {
                  const prof = findMemberProfile(mName);
                  return prof ? (
                    <Link
                      key={mName}
                      href={`/team/${prof.username || prof._id}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#FF6B35]/15 border border-white/10 hover:border-[#FF6B35]/50 text-[11px] text-slate-200 hover:text-white transition"
                    >
                      <img
                        src={prof.avatar || "/images/logo.png"}
                        alt={prof.name}
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      <span>{prof.name}</span>
                    </Link>
                  ) : (
                    <span
                      key={mName}
                      className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300"
                    >
                      {mName}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                {(() => {
                  const leaderProf = findMemberProfile(ach.teamLeader);
                  return leaderProf ? (
                    <span>
                      Leader:{" "}
                      <Link
                        href={`/team/${leaderProf.username || leaderProf._id}`}
                        className="text-white hover:text-[#FF6B35] underline underline-offset-2 font-semibold"
                      >
                        {ach.teamLeader}
                      </Link>
                    </span>
                  ) : (
                    <span>Leader: {ach.teamLeader}</span>
                  );
                })()}
              </div>

              <div className="flex items-center gap-3">
                <CreateShareCardButton
                  label="Create Card"
                  achievement={{
                    id: ach._id,
                    title: ach.title,
                    eventName: ach.eventName,
                    organizer: ach.organizer,
                    position: ach.position,
                    prizeAmount: ach.prizeAmount,
                    year: ach.year,
                    category: ach.category,
                    description: ach.description,
                    technologies: ach.technologies,
                    shareUrl: `/achievements/${ach.slug}`,
                    members: resolveAchievementMembers(ach),
                  }}
                />
                <Link
                  href={`/achievements/${ach.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors"
                >
                  <span>View Case Study</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
