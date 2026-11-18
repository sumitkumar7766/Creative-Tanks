import React from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { getAchievementBySlug } from "@/lib/data-provider";
import {
  Trophy,
  Award,
  Calendar,
  Users,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AchievementDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function AchievementDetailsPage({ params }: AchievementDetailsPageProps) {
  const { slug } = await params;
  const item = await getAchievementBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 space-y-12">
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
            Organized by: <strong className="text-white">{item.organizer}</strong>
          </div>

          {item.prizeAmount && (
            <div className="inline-block px-4 py-2 rounded-2xl bg-[#FF6B35]/15 border border-[#FF6B35]/40 text-sm font-bold text-[#FF6B35]">
              Prize / Honor: {item.prizeAmount}
            </div>
          )}
        </div>

        {/* Certificate / Editorial Showcase Card */}
        <div className="p-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#FF6B35]" />
              Achievement Summary
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/10">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                The Hackathon Problem Statement
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{item.problemStatement}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">
                Our Winning Solution
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{item.solutionSummary}</p>
            </div>
          </div>

          {/* Team Members */}
          <div className="pt-4 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Team Members
            </h3>
            <div className="flex flex-wrap gap-2">
              {item.teamMembers?.map((m: string) => (
                <span
                  key={m}
                  className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-medium"
                >
                  {m}
                </span>
              ))}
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
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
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

        {/* CTA */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-[#180C07] via-[#12151E] to-[#08090D] border border-[#FF6B35]/40 text-center space-y-4">
          <h2 className="text-2xl font-black text-white">Work With Award-Winning Engineers</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Harness the same innovation and speed that wins national hackathons for your business.
          </p>
          <a
            href="/build-your-project"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-[#FF6B35]/30 hover:scale-105 transition-all"
          >
            <span>Start a Project</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
