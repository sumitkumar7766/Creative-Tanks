import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import {
  CreateShareCardButton,
  ShareCardMemberInfo,
} from "@/components/shared/SocialAchievementCardModal";
import {
  getAchievementBySlug,
  getPublicTeamMembers,
  getWebsiteSettings,
} from "@/lib/data-provider";
import {
  Trophy,
  Award,
  Calendar,
  Users,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AchievementDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function AchievementDetailsPage({
  params,
}: AchievementDetailsPageProps) {
  const { slug } = await params;
  const [item, teamMembers, settings] = await Promise.all([
    getAchievementBySlug(slug),
    getPublicTeamMembers(),
    getWebsiteSettings(),
  ]);

  const findMemberProfile = (nameOrId: string) => {
    const norm = String(nameOrId || "")
      .trim()
      .toLowerCase();
    return (teamMembers || []).find(
      (tm: any) =>
        tm._id === nameOrId ||
        String(tm.name || "")
          .trim()
          .toLowerCase() === norm ||
        String(tm.username || "")
          .trim()
          .toLowerCase() === norm,
    );
  };

  if (settings?.maintenanceMode?.enabled) {
    return (
      <MaintenanceScreen
        title={settings.maintenanceMode.title}
        message={settings.maintenanceMode.message}
        email={settings.email}
        whatsappNumber={settings.whatsappNumber}
      />
    );
  }

  if (!item) {
    notFound();
  }

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="achievement_view" entitySlug={slug} />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10 sm:space-y-12">
        {/* Back Link */}
        <div>
          <Link
            href="/achievements"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Achievements</span>
          </Link>
        </div>

        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              <span>{item.position}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-mono">
              {item.year}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {item.title}
          </h1>

          <div className="text-sm text-slate-400">
            Organized by:{" "}
            <strong className="text-white">{item.organizer}</strong>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {item.prizeAmount && (
              <div className="inline-block px-4 py-2 rounded-2xl bg-[#FF6B35]/15 border border-[#FF6B35]/40 text-xs sm:text-sm font-bold text-[#FF6B35]">
                Prize / Honor: {item.prizeAmount}
              </div>
            )}
            <CreateShareCardButton
              label="Create Share Card"
              achievement={(() => {
                const rawNames: string[] = Array.from(
                  new Set([item.teamLeader, ...(item.teamMembers || [])].filter(Boolean))
                );
                const byId = new Map<string, ShareCardMemberInfo>();
                for (const id of item.teamMemberIds || []) {
                  const prof = findMemberProfile(id);
                  if (prof) {
                    byId.set(prof._id, {
                      id: prof._id,
                      name: prof.name,
                      username: prof.username,
                      designation: prof.designation,
                      avatar: prof.avatar,
                      profileUrl: `/team/${prof.username || prof._id}`,
                      isLeader: prof.name === item.teamLeader,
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
                      isLeader: nm === item.teamLeader || prof.name === item.teamLeader,
                    });
                  }
                }
                const matchedLower = new Set(
                  Array.from(byId.values()).map((m) => m.name.trim().toLowerCase())
                );
                const unmatched: ShareCardMemberInfo[] = rawNames
                  .filter((n) => !matchedLower.has(String(n).trim().toLowerCase()))
                  .map((name) => ({ name, isLeader: name === item.teamLeader }));
                return {
                  id: String(item._id || ""),
                  title: item.title,
                  eventName: item.eventName,
                  organizer: item.organizer,
                  position: item.position,
                  prizeAmount: item.prizeAmount,
                  year: item.year,
                  category: item.category,
                  description: item.description,
                  technologies: item.technologies,
                  shareUrl: `/achievements/${item.slug}`,
                  members: [...Array.from(byId.values()), ...unmatched],
                };
              })()}
            />
          </div>
        </div>

        {/* Certificate / Editorial Showcase Card */}
        <div className="p-6 sm:p-10 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FF6B35]" />
              Achievement Summary
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/10">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                The Hackathon Problem Statement
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.problemStatement}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">
                Our Winning Solution
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {item.solutionSummary}
              </p>
            </div>
          </div>

          {/* Team Members */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Team Leader &amp; Members
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {(() => {
                const rawNames: string[] = Array.from(
                  new Set(
                    [item.teamLeader, ...(item.teamMembers || [])].filter(
                      Boolean,
                    ),
                  ),
                );
                const selectedIds: string[] = item.teamMemberIds || [];
                const matchedProfiles = new Map<string, any>();

                for (const id of selectedIds) {
                  const prof = findMemberProfile(id);
                  if (prof)
                    matchedProfiles.set(prof._id, {
                      ...prof,
                      isLeader: prof.name === item.teamLeader,
                    });
                }
                for (const nm of rawNames) {
                  const prof = findMemberProfile(nm);
                  if (prof)
                    matchedProfiles.set(prof._id, {
                      ...prof,
                      isLeader:
                        nm === item.teamLeader || prof.name === item.teamLeader,
                    });
                }

                const matchedNamesLower = new Set(
                  Array.from(matchedProfiles.values()).map((p) =>
                    String(p.name || "")
                      .trim()
                      .toLowerCase(),
                  ),
                );
                const unmatchedNames = rawNames.filter(
                  (n) => !matchedNamesLower.has(String(n).trim().toLowerCase()),
                );

                return (
                  <>
                    {Array.from(matchedProfiles.values()).map((prof: any) => (
                      <Link
                        key={prof._id}
                        href={`/team/${prof.username || prof._id}`}
                        className="group inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-[#FF6B35]/15 border border-white/10 hover:border-[#FF6B35]/50 transition"
                      >
                        <img
                          src={prof.avatar || "/images/logo.png"}
                          alt={prof.name}
                          className="w-7 h-7 rounded-xl object-cover border border-white/15"
                        />
                        <div className="text-left">
                          <div className="text-xs font-bold text-white group-hover:text-[#FF6B35] transition flex items-center gap-1.5">
                            <span>{prof.name}</span>
                            {prof.isLeader && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                Leader
                              </span>
                            )}
                          </div>
                          {prof.designation && (
                            <div className="text-[10px] text-slate-400">
                              {prof.designation}
                            </div>
                          )}
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#FF6B35] transition" />
                      </Link>
                    ))}
                    {unmatchedNames.map((m: string) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs text-white font-medium"
                      >
                        {m}
                        {m === item.teamLeader && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                            Leader
                          </span>
                        )}
                      </span>
                    ))}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Technologies Used */}
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Technologies Deployed
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.technologies?.map((tech: string) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-xs font-mono text-[#FF6B35]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Official Verification Link */}
          {item.proofUrl && (
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verified Competition Credential</span>
              </div>
              <a
                href={item.proofUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#FF6B35] transition-colors"
              >
                <span>Official Proof Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Certificates Section (Multiple) */}
        {(() => {
          const certImages = Array.from(
            new Set(
              [
                item.certificateImage,
                ...(Array.isArray(item.certificates) ? item.certificates : []),
              ].filter(Boolean),
            ),
          ) as string[];
          if (certImages.length === 0) return null;
          return (
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-[#FF6B35]" />
                Certificates ({certImages.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {certImages.map((src, idx) => (
                  <a
                    key={idx}
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-[#FF6B35]/60 transition-all"
                  >
                    <img
                      src={src}
                      alt={`${item.title} - Certificate ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </a>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Event Winning Images Section (Multiple) */}
        {(() => {
          const eventImages = Array.from(
            new Set(
              (Array.isArray(item.eventPhotos) ? item.eventPhotos : []).filter(
                Boolean,
              ),
            ),
          ) as string[];
          if (eventImages.length === 0) return null;
          return (
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#FF6B35]" />
                Event Winning Photos ({eventImages.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {eventImages.map((src, idx) => (
                  <a
                    key={idx}
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-[#FF6B35]/60 transition-all"
                  >
                    <img
                      src={src}
                      alt={`${item.title} - Event Photo ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </a>
                ))}
              </div>
            </div>
          );
        })()}

        {/* CTA */}
        <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-[#180C07] via-[#12151E] to-[#08090D] border border-[#FF6B35]/40 text-center space-y-4 shadow-xl">
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Work With Award-Winning Engineers
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Harness the same innovation and speed that wins national hackathons
            for your business.
          </p>
          <Link
            href="/build-your-project"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all"
          >
            <span>Start a Project</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
