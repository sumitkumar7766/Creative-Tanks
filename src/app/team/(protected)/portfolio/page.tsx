"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, ExternalLink, Award, FolderKanban, Edit3 } from "lucide-react";
import { CreateShareCardButton } from "@/components/shared/SocialAchievementCardModal";

export default function TeamPortfolioPage() {
  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/team/profile", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/team/projects", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/team/achievements", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([prof, proj, ach]) => {
        if (prof.success) setProfile(prof.data);
        if (proj.success) setProjects(proj.data || []);
        if (ach.success) setAchievements(ach.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !profile) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 bg-[#121720] rounded-xl animate-pulse" />
        <div className="h-32 bg-[#121720] border border-[#242C38] rounded-2xl animate-pulse" />
      </div>
    );
  }

  const personalProjects: any[] = profile.profileProjects || [];
  const personalAchievements: any[] = profile.profileAchievements || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Globe className="w-6 h-6 text-[#FF6B2C]" /> Public Portfolio Overview
          </h1>
          <p className="text-xs text-[#8B96A5] mt-1">
            Review what appears on your public Creative Tanks profile once approved by Admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/team/profile"
            className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#FF6B2C]" /> Edit Profile
          </Link>
          {profile.username && (
            <Link
              href={`/team/${profile.username}`}
              target="_blank"
              className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF7F47] text-white text-xs font-bold flex items-center gap-1.5"
            >
              {profile.profileApproved ? "Live Public Profile" : "Preview Public Profile"}{" "}
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <div className="flex flex-wrap justify-between items-start gap-2">
          <div>
            <h2 className="text-lg font-black text-white">{profile.name}</h2>
            <p className="text-sm text-[#FF6B2C] font-semibold">{profile.designation}</p>
            {profile.username && (
              <p className="text-xs text-[#64748B] mt-0.5">/team/{profile.username}</p>
            )}
          </div>
          <span
            className={`text-xs px-3 py-1 rounded-lg font-bold capitalize ${
              profile.profileApproved
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            {profile.profileApproved ? "Approved Public Profile" : "Pending Admin Review"}
          </span>
        </div>
        <p className="text-xs text-[#9CA3AF] leading-relaxed">
          {profile.bio || "Add a professional bio from My Profile to introduce yourself publicly."}
        </p>
        {Array.isArray(profile.skills) && profile.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.skills.map((s: string) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-lg bg-[#0D1016] border border-[#242C38] text-[11px] text-[#CBD5E1]"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#FF6B2C]" /> Portfolio Projects (
              {projects.length + personalProjects.length})
            </h2>
            <Link href="/team/projects" className="text-xs text-[#FF6B2C] hover:underline">
              All Projects
            </Link>
          </div>
          {projects.length === 0 && personalProjects.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No projects added yet.</p>
          ) : (
            <div className="space-y-2">
              {projects.map((p) => (
                <Link
                  key={p._id}
                  href={`/team/projects/${p._id}`}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/40 flex justify-between items-center text-xs"
                >
                  <span className="font-bold text-white">{p.title}</span>
                  <span className="text-[#FF6B2C] font-semibold">
                    {p.calculatedProgress ?? 0}% • Agency
                  </span>
                </Link>
              ))}
              {personalProjects.map((p: any) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex justify-between items-center text-xs"
                >
                  <span className="font-bold text-white">{p.name}</span>
                  <span
                    className={`capitalize text-[10px] px-2 py-0.5 rounded font-bold ${
                      p.approvalStatus === "approved"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {p.visibility} • {p.approvalStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-[#FF6B2C]" /> Portfolio Achievements (
              {achievements.length + personalAchievements.length})
            </h2>
            <Link href="/team/achievements" className="text-xs text-[#FF6B2C] hover:underline">
              All Achievements
            </Link>
          </div>
          {achievements.length === 0 && personalAchievements.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No achievements linked yet.</p>
          ) : (
            <div className="space-y-2">
              {achievements.map((a) => (
                <div
                  key={a._id}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex flex-wrap justify-between items-center gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{a.title}</div>
                    <div className="text-[11px] text-[#8B96A5]">
                      {a.position} •{" "}
                      <span
                        className={`capitalize font-semibold ${
                          a.verificationStatus === "verified" || a.verificationStatus === "public"
                            ? "text-emerald-400"
                            : "text-amber-300"
                        }`}
                      >
                        {a.verificationStatus}
                      </span>
                    </div>
                  </div>
                  <CreateShareCardButton
                    label="Share Card"
                    achievement={{
                      id: a._id,
                      title: a.title,
                      eventName: a.eventName,
                      organizer: a.organizer,
                      position: a.position,
                      prizeAmount: a.prizeAmount,
                      year: a.year,
                      description: a.description,
                      technologies: a.technologies,
                      shareUrl: a.slug
                        ? `/achievements/${a.slug}`
                        : profile.username
                        ? `/team/${profile.username}`
                        : "/achievements",
                      members: Array.from(
                        new Set([a.teamLeader, ...(a.teamMembers || []), profile.name].filter(Boolean))
                      ).map((name: string) => {
                        const isMe =
                          name.trim().toLowerCase() === String(profile.name || "").trim().toLowerCase();
                        return {
                          name,
                          id: isMe ? profile._id : undefined,
                          username: isMe ? profile.username : undefined,
                          designation: isMe ? profile.designation : undefined,
                          avatar: isMe ? profile.avatar : undefined,
                          profileUrl: isMe && profile.username ? `/team/${profile.username}` : undefined,
                          isLeader: name === a.teamLeader,
                        };
                      }),
                    }}
                  />
                </div>
              ))}
              {personalAchievements.map((a: any) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex flex-wrap justify-between items-center gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{a.title}</div>
                    <span
                      className={`capitalize text-[10px] px-2 py-0.5 rounded font-bold inline-block mt-1 ${
                        a.approvalStatus === "approved"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {a.visibility} • {a.approvalStatus}
                    </span>
                  </div>
                  <CreateShareCardButton
                    label="Share Card"
                    achievement={{
                      id: a.id,
                      title: a.title,
                      organizer: a.organizer,
                      position: a.rank || a.award,
                      prizeAmount: a.award,
                      year: a.date,
                      category: a.category,
                      shareUrl: profile.username ? `/team/${profile.username}` : "/achievements",
                      members: [
                        {
                          id: profile._id,
                          name: profile.name,
                          username: profile.username,
                          designation: profile.designation,
                          avatar: profile.avatar,
                          profileUrl: profile.username ? `/team/${profile.username}` : undefined,
                        },
                      ],
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
