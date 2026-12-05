import Link from "next/link";
import ProfileAvatarLightbox from "@/components/team/ProfileAvatarLightbox";
import {
  CreateShareCardButton,
  ShareCardMemberInfo,
} from "@/components/shared/SocialAchievementCardModal";
import { getPublicTeamMembers } from "@/lib/data-provider";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { connectToDatabase } from "@/lib/mongodb";
import { TeamMember } from "@/models/TeamMember";
import { Project } from "@/models/Project";
import { Achievement } from "@/models/Achievement";
import { getSessionUser, getTeamSessionUser } from "@/lib/auth";
import {
  sanitizeTeamMemberForPublic,
  sanitizeTeamMemberForPreview,
} from "@/lib/team-profile";
import { GithubIcon, LinkedinIcon } from "@/components/shared/BrandIcons";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Trophy,
  ExternalLink,
  Code2,
  Globe,
  Share2,
  CheckCircle2,
  Sparkles,
  Eye,
  Award,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicTeamMemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  await connectToDatabase();

  const normalized = decodeURIComponent(username).trim().toLowerCase();
  const query: any = {
    $or: [{ username: normalized }, { username }],
  };
  if (mongoose.Types.ObjectId.isValid(username)) {
    query.$or.push({ _id: new mongoose.Types.ObjectId(username) });
  }

  const rawMember = await TeamMember.findOne(query)
    .select("-passwordHash -email -phone")
    .lean();

  if (!rawMember) {
    notFound();
  }

  // Check if viewer is the profile owner or an Admin (for Preview Mode on unapproved profiles)
  const [teamSession, adminSession] = await Promise.all([
    getTeamSessionUser(),
    getSessionUser(),
  ]);

  const isOwnerOrAdmin =
    Boolean(adminSession) ||
    (Boolean(teamSession) && teamSession?.id === rawMember._id.toString());

  const isPublished = Boolean(rawMember.isVisible && rawMember.profileApproved !== false);

  if (!isPublished && !isOwnerOrAdmin) {
    notFound();
  }

  const member = isPublished
    ? sanitizeTeamMemberForPublic(rawMember)
    : sanitizeTeamMemberForPreview(rawMember);

  if (!member) {
    notFound();
  }

  const [agencyProjects, agencyAchievements, allPublicMembers] = await Promise.all([
    Project.find({ assignedTeamIds: rawMember._id, isVisible: true })
      .select(
        "title slug summary category thumbnailUrl liveUrl githubUrl techStack",
      )
      .lean(),
    Achievement.find({
      $or: [
        { teamMemberIds: rawMember._id.toString() },
        { memberId: rawMember._id.toString() },
      ],
      verificationStatus: { $in: ["verified", "public"] },
    })
      .select(
        "title slug eventName organizer position prizeAmount year certificateUrl description teamLeader teamMembers teamMemberIds technologies",
      )
      .lean(),
    getPublicTeamMembers(),
  ]);

  const ownerMemberCardInfo: ShareCardMemberInfo = {
    id: rawMember._id.toString(),
    name: member.name,
    username: member.username,
    designation: member.designation,
    avatar: member.avatar,
    profileUrl: `/team/${member.username || rawMember._id.toString()}`,
  };

  const resolveAgencyMembers = (aa: any): ShareCardMemberInfo[] => {
    const rawNames = Array.from(
      new Set([aa.teamLeader, ...(aa.teamMembers || [])].filter(Boolean))
    );
    const byId = new Map<string, ShareCardMemberInfo>();
    const findProf = (val: string) => {
      const norm = String(val || "").trim().toLowerCase();
      return (allPublicMembers || []).find(
        (tm: any) =>
          tm._id === val ||
          String(tm.name || "").trim().toLowerCase() === norm ||
          String(tm.username || "").trim().toLowerCase() === norm
      );
    };
    for (const id of aa.teamMemberIds || []) {
      const prof = findProf(id);
      if (prof) {
        byId.set(prof._id, {
          id: prof._id,
          name: prof.name,
          username: prof.username,
          designation: prof.designation,
          avatar: prof.avatar,
          profileUrl: `/team/${prof.username || prof._id}`,
          isLeader: prof.name === aa.teamLeader,
        });
      }
    }
    for (const nm of rawNames) {
      const prof = findProf(nm);
      if (prof) {
        byId.set(prof._id, {
          id: prof._id,
          name: prof.name,
          username: prof.username,
          designation: prof.designation,
          avatar: prof.avatar,
          profileUrl: `/team/${prof.username || prof._id}`,
          isLeader: nm === aa.teamLeader || prof.name === aa.teamLeader,
        });
      }
    }
    if (!byId.has(ownerMemberCardInfo.id || "")) {
      byId.set(ownerMemberCardInfo.id || ownerMemberCardInfo.name, {
        ...ownerMemberCardInfo,
        isLeader: ownerMemberCardInfo.name === aa.teamLeader,
      });
    }
    const matchedLower = new Set(
      Array.from(byId.values()).map((m) => m.name.trim().toLowerCase())
    );
    const unmatched: ShareCardMemberInfo[] = rawNames
      .filter((n) => !matchedLower.has(String(n).trim().toLowerCase()))
      .map((name) => ({ name: String(name), isLeader: name === aa.teamLeader }));
    return [...Array.from(byId.values()), ...unmatched];
  };

  const allSkillTags = Array.from(
    new Set([
      ...(member.programmingLanguages || []),
      ...(member.frameworks || []),
      ...(member.tools || []),
      ...(member.skills || []),
    ]),
  );

  const totalProjects =
    (member.profileProjects?.length || 0) + agencyProjects.length;
  const totalAchievements =
    (member.profileAchievements?.length || 0) + agencyAchievements.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#08090D] text-[#F5F7FA]">
      <Navbar />

      <main className="flex-1 relative overflow-hidden pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Ambient Background Glows */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[820px] rounded-full bg-[#FF6B2C]/12 blur-[150px]" />
        <div className="pointer-events-none absolute top-96 right-0 h-[320px] w-[420px] rounded-full bg-emerald-500/5 blur-[130px]" />

        <div className="relative max-w-5xl mx-auto space-y-8">
          {/* Preview Mode Banner when viewing an unapproved/pending profile */}
          {!isPublished && isOwnerOrAdmin && (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong className="text-amber-300">Preview Mode:</strong> This
                  profile is currently{" "}
                  <span className="uppercase font-semibold">
                    {rawMember.profileReviewStatus || "pending"}
                  </span>{" "}
                  and is only visible to you and Admins until Admin approves it.
                </span>
              </div>
              <Link
                href={adminSession ? "/admin/team" : "/team/profile"}
                className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-black hover:bg-amber-400 transition"
              >
                {adminSession ? "Review in Admin" : "Back to Edit Profile"}
              </Link>
            </div>
          )}

          <div className="flex items-center justify-between">
            <Link
              href="/team"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Team Directory
            </Link>
          </div>

          {/* Hero Profile Card */}
          <section className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-[#141A24] via-[#11161F] to-[#0B0E14] p-6 sm:p-10 shadow-2xl shadow-black/50 overflow-hidden">
            <div className="absolute top-0 right-0 h-44 w-44 bg-[#FF6B2C]/10 blur-3xl rounded-full pointer-events-none" />

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                <div className="relative shrink-0">
                  <ProfileAvatarLightbox
                    src={member.avatar || "/images/logo.png"}
                    alt={member.name}
                  />
                  {member.availabilityLabel === "Available" ||
                  member.availabilityLabel === "Open to Collaboration" ? (
                    <span
                      title={member.availabilityLabel}
                      className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 border-4 border-[#121720]"
                    />
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                      {member.name}
                    </h1>
                    {isPublished && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified Member
                      </span>
                    )}
                  </div>

                  <p className="text-base font-semibold text-[#FF6B2C]">
                    {member.designation}
                    {member.role ? ` · ${member.role}` : ""}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    {member.location && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 border border-white/10">
                        <MapPin className="w-3.5 h-3.5 text-[#FF6B2C]" />{" "}
                        {member.location}
                      </span>
                    )}
                    {member.experienceLevel && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 border border-white/10">
                        <Award className="w-3.5 h-3.5 text-amber-400" />{" "}
                        {member.experienceLevel}
                      </span>
                    )}
                    {member.availabilityLabel && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-emerald-300 border border-emerald-500/25">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        {member.availabilityLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Approved Social Links */}
              <div className="flex flex-wrap items-center gap-2.5">
                {member.github && (
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-[#FF6B2C]/50 hover:bg-white/10 transition"
                  >
                    <GithubIcon className="w-4 h-4" /> GitHub
                  </a>
                )}
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-[#FF6B2C]/50 hover:bg-white/10 transition"
                  >
                    <LinkedinIcon className="w-4 h-4" /> LinkedIn
                  </a>
                )}
                {member.portfolioUrl && (
                  <a
                    href={member.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/35 text-xs font-semibold text-[#FF6B2C] hover:bg-[#FF6B2C] hover:text-white transition"
                  >
                    <Globe className="w-4 h-4" /> Portfolio
                  </a>
                )}
                {member.twitter && (
                  <a
                    href={member.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-[#FF6B2C]/50 transition"
                  >
                    <Share2 className="w-4 h-4" /> X
                  </a>
                )}
                {member.instagram && (
                  <a
                    href={member.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-[#FF6B2C]/50 transition"
                  >
                    <Share2 className="w-4 h-4" /> Instagram
                  </a>
                )}
              </div>
            </div>

            {member.bio && (
              <p className="mt-6 text-sm sm:text-base text-slate-300 leading-relaxed border-t border-white/10 pt-6">
                {member.bio}
              </p>
            )}

            {(member.specialization ||
              member.preferredWorkAreas?.length > 0) && (
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                {member.specialization && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/35 px-3 py-1.5 text-[#FF6B2C] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" /> {member.specialization}
                  </span>
                )}
                {(member.preferredWorkAreas || []).map((area: string) => (
                  <span
                    key={area}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-slate-300"
                  >
                    {area}
                  </span>
                ))}
              </div>
            )}

            {/* Quick Stats Strip */}
            <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#08090D]/70 border border-white/10 p-3.5">
                <div className="text-[11px] text-slate-400">Projects</div>
                <div className="text-xl font-bold text-white mt-0.5">
                  {totalProjects}
                </div>
              </div>
              <div className="rounded-2xl bg-[#08090D]/70 border border-white/10 p-3.5">
                <div className="text-[11px] text-slate-400">Achievements</div>
                <div className="text-xl font-bold text-amber-400 mt-0.5">
                  {totalAchievements}
                </div>
              </div>
              <div className="rounded-2xl bg-[#08090D]/70 border border-white/10 p-3.5">
                <div className="text-[11px] text-slate-400">
                  Experience Roles
                </div>
                <div className="text-xl font-bold text-white mt-0.5">
                  {member.experience?.length || 0}
                </div>
              </div>
              <div className="rounded-2xl bg-[#08090D]/70 border border-white/10 p-3.5">
                <div className="text-[11px] text-slate-400">
                  Skills &amp; Stack
                </div>
                <div className="text-xl font-bold text-[#FF6B2C] mt-0.5">
                  {Math.max(
                    member.skillItems?.length || 0,
                    allSkillTags.length,
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Skills & Technologies */}
          {(member.skillItems?.length > 0 ||
            allSkillTags.length > 0 ||
            member.softSkills?.length > 0) && (
            <section className="rounded-3xl border border-white/10 bg-[#121720]/90 p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#FF6B2C]" /> Skills &amp;
                Technical Stack
              </h2>

              {member.skillItems?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {member.skillItems.map((s: any) => (
                    <div
                      key={s.id}
                      className="rounded-2xl border border-white/10 bg-[#08090D] p-4 flex items-center justify-between hover:border-[#FF6B2C]/35 transition"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {s.name}
                        </div>
                        <div className="text-[11px] text-slate-400 capitalize mt-0.5">
                          {s.category}
                        </div>
                      </div>
                      <span className="rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF6B2C]">
                        {s.proficiency}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {allSkillTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {allSkillTags.map((tag: string) => (
                    <span
                      key={tag}
                      className="rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {member.softSkills?.length > 0 && (
                <div className="pt-3 border-t border-white/10">
                  <div className="text-xs font-semibold text-slate-400 mb-2.5">
                    Soft Skills
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {member.softSkills.map((soft: string) => (
                      <span
                        key={soft}
                        className="rounded-xl bg-sky-500/10 border border-sky-500/25 px-3 py-1 text-xs text-sky-200"
                      >
                        {soft}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Portfolio Projects */}
          {(member.profileProjects?.length > 0 ||
            agencyProjects.length > 0) && (
            <section className="rounded-3xl border border-white/10 bg-[#121720]/90 p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-[#FF6B2C]" /> Projects &amp;
                Contributions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {member.profileProjects.map((p: any) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-white/10 bg-[#08090D] p-5 hover:border-[#FF6B2C]/40 transition flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      {p.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-44 w-full rounded-xl object-cover border border-white/10"
                        />
                      )}
                      <div>
                        <h3 className="text-base font-bold text-white">
                          {p.name}
                        </h3>
                        {p.assignedRole && (
                          <p className="text-xs text-[#FF6B2C] font-semibold mt-0.5">
                            {p.assignedRole}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {p.description}
                      </p>
                      {p.contribution && (
                        <p className="text-xs text-slate-400 leading-relaxed">
                          <span className="text-slate-200 font-semibold">
                            Contribution:{" "}
                          </span>
                          {p.contribution}
                        </p>
                      )}
                      {p.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {p.technologies.map((tech: string) => (
                            <span
                              key={tech}
                              className="rounded-lg bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {(p.githubUrl || p.liveUrl) && (
                      <div className="flex items-center gap-4 pt-3 border-t border-white/10 text-xs font-medium">
                        {p.githubUrl && (
                          <a
                            href={p.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white"
                          >
                            <Code2 className="w-3.5 h-3.5" /> Source Code
                          </a>
                        )}
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#FF6B2C] hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Live Demo
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {agencyProjects.map((ap: any) => (
                  <Link
                    key={ap._id.toString()}
                    href={`/projects/${ap.slug}`}
                    className="rounded-2xl border border-white/10 bg-[#08090D] p-5 hover:border-[#FF6B2C]/40 transition flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#FF6B2C] font-bold">
                        Creative Tanks Case Study
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">
                        {ap.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-3 leading-relaxed">
                        {ap.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-[#FF6B2C] font-semibold">
                      View Case Study <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Experience & Education */}
          {(member.experience?.length > 0 || member.education?.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {member.experience?.length > 0 && (
                <section className="rounded-3xl border border-white/10 bg-[#121720]/90 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-[#FF6B2C]" /> Experience
                  </h2>
                  <div className="space-y-4">
                    {member.experience.map((ex: any) => (
                      <div
                        key={ex.id}
                        className="rounded-2xl bg-[#08090D] border border-white/10 p-4 border-l-2 border-l-[#FF6B2C]"
                      >
                        <div className="text-sm font-bold text-white">
                          {ex.designation}
                        </div>
                        <div className="text-xs text-[#FF6B2C] font-medium mt-0.5">
                          {ex.company} · {ex.employmentType}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {ex.duration}
                        </div>
                        {ex.responsibilities && (
                          <p className="text-xs text-slate-300 mt-2 whitespace-pre-line leading-relaxed">
                            {ex.responsibilities}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {member.education?.length > 0 && (
                <section className="rounded-3xl border border-white/10 bg-[#121720]/90 p-6 space-y-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#FF6B2C]" />{" "}
                    Education
                  </h2>
                  <div className="space-y-4">
                    {member.education.map((ed: any) => (
                      <div
                        key={ed.id}
                        className="rounded-2xl bg-[#08090D] border border-white/10 p-4 border-l-2 border-l-sky-400"
                      >
                        <div className="text-sm font-bold text-white">
                          {ed.degree}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">
                          {ed.institution}
                          {ed.specialization ? ` · ${ed.specialization}` : ""}
                        </div>
                        {(ed.startYear || ed.graduationYear) && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {ed.startYear || "—"} –{" "}
                            {ed.graduationYear || "Present"}
                          </div>
                        )}
                        {ed.description && (
                          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                            {ed.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* Achievements & Certificates */}
          {(member.profileAchievements?.length > 0 ||
            agencyAchievements.length > 0) && (
            <section className="rounded-3xl border border-white/10 bg-[#121720]/90 p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Verified
                Achievements &amp; Hackathons
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {member.profileAchievements.map((ac: any) => (
                  <div
                    key={ac.id}
                    className="rounded-2xl border border-white/10 bg-[#08090D] p-5 space-y-2.5 hover:border-amber-500/35 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-white">
                        {ac.title}
                      </div>
                      {ac.rank && (
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 shrink-0">
                          {ac.rank}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 capitalize">
                      {ac.type}
                      {ac.eventName ? ` · ${ac.eventName}` : ""}
                      {ac.year ? ` · ${ac.year}` : ""}
                    </div>
                    {ac.description && (
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ac.description}
                      </p>
                    )}
                    {(ac.certificateUrl || ac.proofUrl) && (
                      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/5 text-xs font-medium">
                        {ac.certificateUrl && (
                          <a
                            href={ac.certificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> View
                            Certificate
                          </a>
                        )}
                        {ac.proofUrl && (
                          <a
                            href={ac.proofUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#FF6B2C] hover:underline"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Proof Link
                          </a>
                        )}
                      </div>
                    )}
                    <div className="pt-2 border-t border-white/5 flex justify-end">
                      <CreateShareCardButton
                        label="Create Share Card"
                        achievement={{
                          id: ac.id,
                          title: ac.title,
                          eventName: ac.eventName || ac.organizer,
                          organizer: ac.organizer,
                          position: ac.rank || ac.award,
                          prizeAmount: ac.award,
                          year: ac.year || ac.date,
                          category: ac.category,
                          description: ac.description,
                          shareUrl: `/team/${member.username || rawMember._id.toString()}`,
                          members: [ownerMemberCardInfo],
                        }}
                      />
                    </div>
                  </div>
                ))}

                {agencyAchievements.map((aa: any) => (
                  <div
                    key={aa._id.toString()}
                    className="rounded-2xl border border-white/10 bg-[#08090D] p-5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-bold text-white">
                        {aa.title}
                      </div>
                      {aa.position && (
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 shrink-0">
                          {aa.position}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      {aa.eventName} {aa.year ? `· ${aa.year}` : ""}
                    </div>
                    {aa.description && (
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {aa.description}
                      </p>
                    )}
                    <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                      {aa.slug ? (
                        <Link
                          href={`/achievements/${aa.slug}`}
                          className="text-xs font-semibold text-[#FF6B2C] hover:underline"
                        >
                          View Details →
                        </Link>
                      ) : (
                        <span />
                      )}
                      <CreateShareCardButton
                        label="Create Share Card"
                        achievement={{
                          id: aa._id.toString(),
                          title: aa.title,
                          eventName: aa.eventName,
                          organizer: aa.organizer,
                          position: aa.position,
                          prizeAmount: aa.prizeAmount,
                          year: aa.year,
                          description: aa.description,
                          technologies: aa.technologies,
                          shareUrl: aa.slug
                            ? `/achievements/${aa.slug}`
                            : `/team/${member.username || rawMember._id.toString()}`,
                          members: resolveAgencyMembers(aa),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CTA Footer Card */}
          <section className="rounded-3xl border border-[#FF6B2C]/30 bg-gradient-to-r from-[#FF6B2C]/15 via-[#121720] to-[#121720] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white">
                Want to build with Creative Tanks?
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Start your next web, mobile, SaaS, or AI product with our
                engineering collective.
              </p>
            </div>
            <Link
              href="/contact"
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff7f47] transition shadow-lg shadow-[#FF6B2C]/25"
            >
              Start a Project <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
