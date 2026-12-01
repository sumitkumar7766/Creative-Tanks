import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import PublicReviewsClient from "@/components/public/PublicReviewsClient";
import { getProjectBySlug, getWebsiteSettings } from "@/lib/data-provider";
import {
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  BarChart3,
  Layers,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { GithubIcon } from "@/components/shared/BrandIcons";

interface ProjectDetailsPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProjectBySlug(slug), getWebsiteSettings()]);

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

  if (!project) {
    notFound();
  }

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="project_view" entitySlug={slug} />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10 sm:space-y-12">
        {/* Back Link */}
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Projects</span>
          </Link>
        </div>

        {/* Header Hero */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/40 text-[#FF6B35] text-xs font-bold uppercase tracking-wider">
              {project.industry}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold capitalize">
              Status: {project.status}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            {project.tagline || project.shortOverview}
          </p>

          {/* Action Links */}
          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all"
              >
                <span>Visit Live Platform</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-semibold transition-colors"
              >
                <GithubIcon className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
            )}
          </div>
        </div>

        {/* Featured Cover Image / Showcase */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 aspect-[16/9] bg-slate-900 shadow-2xl shadow-black/80">
          <img
            src={project.coverImage}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Key Metrics / Verified Outcomes */}
        {project.metrics && project.metrics.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            {project.metrics.map((m: any, idx: number) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#0E1015]/90 border border-white/10 text-center space-y-1 shadow-lg"
              >
                <div className="text-2xl sm:text-3xl font-black text-[#FF6B35] tracking-tight">
                  {m.value}
                </div>
                <div className="text-xs font-medium text-slate-400">{m.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Detailed Case Study Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Main Content Column */}
          <div className="lg:col-span-8 space-y-6 sm:space-y-8">
            {/* Overview */}
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/85 border border-white/10 space-y-3 shadow-xl">
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF6B35]" />
                Project Overview
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {project.detailedOverview}
              </p>
            </div>

            {/* Problem & Solution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {project.problemStatement && (
                <div className="p-6 rounded-3xl bg-[#0E1015]/85 border border-white/10 space-y-2.5 shadow-xl">
                  <h3 className="text-sm sm:text-base font-bold text-white">The Problem</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {project.problemStatement}
                  </p>
                </div>
              )}

              {project.solution && (
                <div className="p-6 rounded-3xl bg-[#0E1015]/85 border border-[#FF6B35]/30 space-y-2.5 shadow-xl">
                  <h3 className="text-sm sm:text-base font-bold text-[#FF6B35]">The Solution</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{project.solution}</p>
                </div>
              )}
            </div>

            {/* Core Features */}
            {project.features && project.features.length > 0 && (
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0E1015]/85 border border-white/10 space-y-4 shadow-xl">
                <h2 className="text-lg sm:text-xl font-bold text-white">Key Architectural Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.features.map((feat: string, i: number) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Technology Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.technologies?.map((tech: string) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA Box */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#FF6B35]/20 to-[#12151D] border-2 border-[#FF6B35]/50 space-y-4 text-center shadow-xl">
              <h3 className="text-base sm:text-lg font-black text-white">
                Want a Similar Solution?
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Let&apos;s build an award-winning digital experience tailored to your exact scope.
              </p>
              <Link
                href={`/build-your-project?ref=${project.slug}`}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B35]/40 hover:scale-105 active:scale-95 transition-all block"
              >
                <span>Start Your Project</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Verified Client Reviews for this Project */}
        <div className="space-y-6 pt-8 border-t border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black text-white">Verified Client Reviews</h2>
            <Link href={`/reviews/${project.slug}`} className="text-xs text-[#FF6B35] font-bold hover:underline">
              All Project Reviews →
            </Link>
          </div>
          <PublicReviewsClient initialProjectSlug={project.slug} />
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
