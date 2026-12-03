import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { connectToDatabase } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { sanitizeTeamMemberForPublic } from "@/lib/team-profile";
import { MapPin, Sparkles, ArrowUpRight, Trophy, FolderGit2, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicTeamDirectoryPage() {
  await connectToDatabase();
  const rawMembers = await TeamMember.find({ isVisible: true, profileApproved: { $ne: false } })
    .select("-passwordHash -email -phone")
    .sort({ order: 1, name: 1 })
    .lean();

  const members = rawMembers
    .map((m) => sanitizeTeamMemberForPublic(m))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="min-h-screen flex flex-col bg-[#08090D] text-[#F5F7FA]">
      <Navbar />

      <main className="flex-1 relative overflow-hidden pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full bg-[#FF6B2C]/10 blur-[140px]" />

        <div className="relative max-w-7xl mx-auto space-y-12">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF6B2C]/30 bg-[#FF6B2C]/10 px-3.5 py-1 text-xs font-semibold text-[#FF6B2C]">
              <Sparkles className="w-3.5 h-3.5" />
              Creative Tanks Engineering &amp; Design Collective
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Meet the Builders Behind{" "}
              <span className="bg-gradient-to-r from-[#FF6B2C] to-amber-400 bg-clip-text text-transparent">
                Creative Tanks
              </span>
            </h1>
            <p className="text-base text-slate-400 leading-relaxed">
              Explore verified member portfolios, technical specializations, shipped products, and
              hackathon achievements approved for public showcase.
            </p>
          </div>

          {members.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-[#121720]/80 p-12 text-center text-slate-400">
              No public team profiles are published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {members.map((m) => {
                const topSkills =
                  m.skillItems?.length > 0
                    ? m.skillItems.slice(0, 5).map((s: any) => s.name)
                    : (m.skills || []).slice(0, 5);
                const href = m.username ? `/team/${m.username}` : `/team/${m._id}`;

                return (
                  <Link
                    key={m._id}
                    href={href}
                    className="group relative rounded-3xl border border-white/10 bg-[#121720]/90 p-6 hover:border-[#FF6B2C]/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5 shadow-xl shadow-black/30"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={m.avatar || "/images/logo.png"}
                            alt={m.name}
                            className="h-16 w-16 rounded-2xl object-cover border border-white/15 bg-slate-800"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h2 className="text-lg font-bold text-white group-hover:text-[#FF6B2C] transition">
                                {m.name}
                              </h2>
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            </div>
                            <p className="text-xs font-semibold text-[#FF6B2C]">{m.designation}</p>
                            {m.location && (
                              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3" /> {m.location}
                              </p>
                            )}
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#FF6B2C] transition shrink-0" />
                      </div>

                      {m.availabilityLabel && (
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          {m.availabilityLabel}
                        </div>
                      )}

                      {m.bio && (
                        <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">{m.bio}</p>
                      )}

                      {topSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {topSkills.map((skill: string) => (
                            <span
                              key={skill}
                              className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-[11px] text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5 text-[#FF6B2C]" />
                        {m.profileProjects?.length || 0} Projects
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-amber-400" />
                        {m.profileAchievements?.length || 0} Achievements
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
