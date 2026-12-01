import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { Project } from "@/models/Project";
import { Hackathon } from "@/models/Hackathon";
import { Achievement } from "@/models/Achievement";
import { getWebsiteSettings } from "@/lib/data-provider";
import { Award, Trophy, FolderGit2, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicTeamMemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();

  const member = await TeamMember.findOne({
    username: username.toLowerCase(),
    isVisible: true,
    profileApproved: { $ne: false },
  })
    .select("name username designation bio skills technologies avatar linkedin github portfolioUrl joinedDate")
    .lean();

  if (!member) notFound();

  const mId = member._id.toString();
  const [projects, hackathons, achievements, settings] = await Promise.all([
    Project.find({
      visibility: { $in: ["public", "partial"] },
      publishStatus: "published",
      $or: [{ projectManagerId: mId }, { "teamAssignments.memberId": mId }],
    })
      .select("title slug industry status")
      .lean(),
    Hackathon.find({
      approvalStatus: "approved",
      "members.memberId": mId,
    })
      .select("name organizer result prize startDate")
      .lean(),
    Achievement.find({
      verificationStatus: { $in: ["verified", "public"] },
      $or: [{ memberId: mId }, { teamMembers: member.name }],
    })
      .select("title slug organizer position year certificateImage")
      .lean(),
    getWebsiteSettings(),
  ]);

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white">
      <BackgroundCanvas3D />
      <Navbar />
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10">
        <Link href="/team" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5" /> All Team Members
        </Link>

        <div className="p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 flex flex-col sm:flex-row gap-6 items-start">
          <img
            src={member.avatar || "/images/logo.png"}
            alt={member.name}
            className="w-24 h-24 rounded-3xl object-cover border border-[#FF6B35]/40 shrink-0"
          />
          <div className="space-y-3">
            <div>
              <h1 className="text-3xl font-black">{member.name}</h1>
              <div className="text-sm font-semibold text-[#FF6B35]">{member.designation}</div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{member.bio}</p>
            <div className="flex flex-wrap gap-1.5">
              {(member.skills || []).map((s: string) => (
                <span key={s} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2 text-[#FF6B35]">
              <FolderGit2 className="w-4 h-4" /> Projects ({projects.length})
            </h2>
            {projects.map((p: any) => (
              <Link key={p._id} href={`/projects/${p.slug}`} className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold">
                {p.title}
              </Link>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2 text-amber-400">
              <Trophy className="w-4 h-4" /> Hackathons ({hackathons.length})
            </h2>
            {hackathons.map((h: any) => (
              <div key={h._id} className="p-3 rounded-xl bg-white/5 text-xs">
                <div className="font-bold">{h.name}</div>
                <div className="text-[#FF6B35]">{h.result}</div>
              </div>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2 text-emerald-400">
              <Award className="w-4 h-4" /> Verified Achievements ({achievements.length})
            </h2>
            {achievements.map((a: any) => (
              <Link key={a._id} href={`/achievements/${a.slug}`} className="block p-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs">
                <div className="font-bold">{a.title}</div>
                <div className="text-slate-400">{a.position} • {a.year}</div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
