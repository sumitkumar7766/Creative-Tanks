"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export default function TeamPortfolioPreviewPage() {
  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/team/profile").then((r) => r.json()),
      fetch("/api/team/projects").then((r) => r.json()),
      fetch("/api/team/achievements").then((r) => r.json()),
    ]).then(([pr, pj, ac]) => {
      if (pr.success) setProfile(pr.data);
      if (pj.success) setProjects(pj.data || []);
      if (ac.success) setAchievements((ac.data || []).filter((a: any) => ["verified", "public"].includes(a.verificationStatus)));
    });
  }, []);

  if (!profile) return <div className="p-6 text-xs text-[#8B96A5]">Loading portfolio...</div>;

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <img src={profile.avatar || "/images/logo.png"} alt={profile.name} className="w-16 h-16 rounded-2xl object-cover border border-[#FF6B2C]/40" />
          <div>
            <h1 className="text-xl font-black">{profile.name}</h1>
            <div className="text-xs text-[#FF6B2C] font-semibold">{profile.designation}</div>
            <p className="text-xs text-[#8B96A5] mt-1 max-w-xl">{profile.bio}</p>
          </div>
        </div>
        {profile.username && profile.profileApproved && (
          <Link href={`/team/${profile.username}`} className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold inline-flex items-center gap-1.5">
            Public Profile <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <h2 className="text-sm font-bold">Projects Contributed ({projects.length})</h2>
          {projects.map((p) => (
            <div key={p._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold">
              {p.title} <span className="text-[#8B96A5]">({p.industry})</span>
            </div>
          ))}
        </div>
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
          <h2 className="text-sm font-bold">Verified Achievements ({achievements.length})</h2>
          {achievements.map((a) => (
            <div key={a._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold">
              {a.title} <span className="text-[#FF6B2C]">• {a.position}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
