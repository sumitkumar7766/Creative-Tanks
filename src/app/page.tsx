import React from "react";
import Link from "next/link";
import HeroScene3D from "@/components/3d/HeroScene3D";
import TrophyScene3D from "@/components/3d/TrophyScene3D";
import Card3D from "@/components/3d/Card3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import {
  getPublicProjects,
  getPublicAchievements,
  getPublicServices,
  getPublicPackages,
  getWebsiteSettings,
  getPublicTestimonials,
} from "@/lib/data-provider";
import {
  Trophy,
  Layers,
  Globe,
  Users,
  Code2,
  ArrowRight,
  Sparkles,
  Laptop,
  Smartphone,
  Cpu,
  Cloud,
  PenTool,
  Grid,
  CheckCircle2,
  MessageSquare,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Star,
} from "lucide-react";

export default async function HomePage() {
  const [projects, achievements, services, packages, settings, testimonials] = await Promise.all([
    getPublicProjects(),
    getPublicAchievements(),
    getPublicServices(),
    getPublicPackages(),
    getWebsiteSettings(),
    getPublicTestimonials(),
  ]);

  const stats = settings?.stats || {
    hackathonsWon: "4+",
    projectsDelivered: "25+",
    liveProducts: "8+",
    clientsServed: "15+",
    technologiesCount: "20+",
  };

  const serviceIcons: Record<string, React.ReactNode> = {
    "Website Development": <Laptop className="w-6 h-6 sm:w-7 sm:h-7" />,
    "Mobile App Development": <Smartphone className="w-6 h-6 sm:w-7 sm:h-7" />,
    "AI & ML Solutions": <Cpu className="w-6 h-6 sm:w-7 sm:h-7" />,
    "SaaS Development": <Cloud className="w-6 h-6 sm:w-7 sm:h-7" />,
    "UI/UX Design": <PenTool className="w-6 h-6 sm:w-7 sm:h-7" />,
    "Custom Software": <Grid className="w-6 h-6 sm:w-7 sm:h-7" />,
    "Custom Software Development": <Grid className="w-6 h-6 sm:w-7 sm:h-7" />,
  };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white overflow-x-hidden">
      {/* 3D Global Ember & Particle Field */}
      <BackgroundCanvas3D />

      <Navbar />

      <main className="relative z-10 pt-20 sm:pt-24 lg:pt-28">
        {/* ============================================================ */}
        {/* HERO SECTION - Faithfully Matching Reference Image           */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4 sm:pt-8 pb-12 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-left">
              {/* Award-Winning Tech Team Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#FF6B35]/10 border border-[#FF6B35]/40 text-[#FF6B35] text-xs font-semibold tracking-wide shadow-[0_0_20px_rgba(255,107,53,0.25)]">
                <Trophy className="w-3.5 h-3.5 text-[#FF6B35]" />
                <span>Award-Winning Tech Team</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
                We Don&apos;t Just Build Projects. We Build{" "}
                <span className="text-[#FF6B35] glow-orange-text block sm:inline">
                  What Comes Next.
                </span>
              </h1>

              {/* Supporting Statement */}
              <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-xl font-normal">
                {settings?.heroSubhead ||
                  "From hackathon-winning innovations to real-world digital products, Creative Tanks transforms ambitious ideas into powerful technology."}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
                <Link
                  href="/projects"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-sm tracking-wide shadow-[0_0_30px_rgba(255,107,53,0.45)] hover:shadow-[0_0_45px_rgba(255,107,53,0.7)] hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  <span>Explore Our Work</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/build-your-project"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#12151D]/90 hover:bg-[#181C26] text-white font-semibold text-sm border border-white/15 hover:border-[#FF6B35]/50 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <Sparkles className="w-4 h-4 text-[#FF6B35]" />
                  <span>Build Your Project</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-3 sm:pt-4 flex flex-wrap items-center gap-3.5 sm:gap-4 border-t border-white/10">
                <div className="flex -space-x-2 shrink-0">
                  <div className="w-8 h-8 rounded-full border-2 border-[#08090D] bg-slate-700 overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                      alt="Client"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#08090D] bg-slate-700 overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                      alt="Client"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#08090D] bg-slate-700 overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
                      alt="Client"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#08090D] bg-[#FF6B35] text-[11px] font-bold text-white flex items-center justify-center">
                    +10
                  </div>
                </div>
                <div className="text-xs text-slate-300 font-medium leading-tight">
                  Trusted by Clients,
                  <br />
                  <span className="text-slate-400">Institutions & Organizations</span>
                </div>
              </div>
            </div>

            {/* Right Column: 3D Floating Scene with Volcanic Rock & Laptop */}
            <div className="lg:col-span-6 relative flex items-center justify-center mt-4 lg:mt-0">
              <div className="absolute inset-0 bg-radial-gradient from-[#FF6B35]/20 via-transparent to-transparent blur-3xl pointer-events-none" />
              <HeroScene3D />
            </div>
          </div>

          {/* ============================================================ */}
          {/* STATS BAR - Clean Responsive Layout                          */}
          {/* ============================================================ */}
          <div className="mt-8 sm:mt-14 rounded-3xl bg-[#0E1015]/90 backdrop-blur-xl border border-white/10 p-4 sm:p-6 shadow-2xl shadow-black/80">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 items-center">
              {/* Stat 1 */}
              <div className="flex items-center gap-3 p-2 sm:p-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 flex items-center justify-center text-[#FF6B35] shrink-0">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{stats.hackathonsWon}</div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400">Hackathons Won</div>
                </div>
              </div>

              {/* Stat 2 */}
              <div className="flex items-center gap-3 p-2 sm:p-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 flex items-center justify-center text-[#FF6B35] shrink-0">
                  <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{stats.projectsDelivered}</div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400">Projects Delivered</div>
                </div>
              </div>

              {/* Stat 3 */}
              <div className="flex items-center gap-3 p-2 sm:p-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 flex items-center justify-center text-[#FF6B35] shrink-0">
                  <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{stats.liveProducts}</div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400">Live Products</div>
                </div>
              </div>

              {/* Stat 4 */}
              <div className="flex items-center gap-3 p-2 sm:p-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 flex items-center justify-center text-[#FF6B35] shrink-0">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{stats.clientsServed}</div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400">Clients Served</div>
                </div>
              </div>

              {/* Stat 5 (Spans 2 columns on mobile for perfect symmetry) */}
              <div className="col-span-2 sm:col-span-1 flex items-center justify-center sm:justify-start gap-3 p-2 sm:p-0 border-t border-white/5 sm:border-0 pt-3 sm:pt-0">
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 flex items-center justify-center text-[#FF6B35] shrink-0">
                  <Code2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-white tracking-tight">{stats.technologiesCount}</div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-400">Technologies</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* SERVICES SECTION - Matching Reference Image                  */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
                <span className="text-[#FF6B35] font-black">//</span> Our Services <span className="text-[#FF6B35] font-black">/</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                End-to-End Digital Solutions
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors group"
            >
              <span>View All Services</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Grid of 6 Service Cards with 3D Tilt */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {services.slice(0, 6).map((service, index) => {
              const isHighlight = index === 0;
              return (
                <Card3D key={service.slug} depth={16}>
                  <Link
                    href={`/services/${service.slug}`}
                    className={`block h-full p-4 sm:p-5 rounded-2xl sm:rounded-3xl transition-all duration-300 relative group ${
                      isHighlight
                        ? "bg-gradient-to-b from-[#FF6B35]/30 to-[#12151D] border-2 border-[#FF6B35] shadow-[0_0_30px_rgba(255,107,53,0.35)]"
                        : "bg-[#0E1015]/85 hover:bg-[#141720] border border-white/10 hover:border-[#FF6B35]/40"
                    }`}
                  >
                    <div className="flex flex-col items-center text-center space-y-3 h-full justify-between">
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
                          isHighlight
                            ? "bg-[#FF6B35] text-white shadow-lg shadow-[#FF6B35]/50"
                            : "bg-white/5 text-slate-300 group-hover:text-[#FF6B35] group-hover:bg-[#FF6B35]/15"
                        }`}
                      >
                        {serviceIcons[service.title] || <Laptop className="w-6 h-6" />}
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#FF6B35] transition-colors leading-snug">
                          {service.title}
                        </h3>
                        <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono">
                          Starting ₹{service.startingPrice?.toLocaleString("en-IN") || "1,399"}
                        </p>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          isHighlight
                            ? "bg-[#FF6B35] text-white"
                            : "bg-white/5 text-slate-400 group-hover:bg-[#FF6B35] group-hover:text-white"
                        }`}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </Link>
                </Card3D>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* ACHIEVEMENTS SECTION - Matching Reference Image              */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
                <span className="text-[#FF6B35] font-black">//</span> Our Achievements
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                Recognized for Innovation
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Hackathon wins, grand finalist positions and top rankings at national-level competitions.
              </p>
            </div>
            <Link
              href="/achievements"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors group"
            >
              <span>View All Achievements</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* 3D Showcase Container with Pedestal & Laurel Cards */}
          <div className="relative rounded-3xl bg-gradient-to-b from-[#11141D] to-[#0A0C11] border border-white/10 p-5 sm:p-8 lg:p-10 overflow-hidden shadow-2xl">
            <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-[#FF6B35]/15 blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10">
              {/* Left: 3D Golden Trophy on Illuminated Pedestal */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center text-center">
                <div className="relative w-full max-w-[260px] sm:max-w-[280px]">
                  <TrophyScene3D />
                </div>
                <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-bold mt-1">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>National Champions 2026</span>
                </div>
              </div>

              {/* Center: Laurels & Award Cards */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
                {achievements.slice(0, 4).map((ach) => (
                  <Link
                    key={ach.slug}
                    href={`/achievements/${ach.slug}`}
                    className="p-3.5 sm:p-4 rounded-2xl bg-[#0E1015]/85 hover:bg-[#141722] border border-white/10 hover:border-[#FF6B35]/50 transition-all text-center flex flex-col items-center justify-center space-y-1.5 group"
                  >
                    <div className="text-amber-400 text-lg sm:text-xl font-serif">🪶</div>
                    <div className="text-xs font-bold text-white group-hover:text-[#FF6B35] transition-colors leading-tight line-clamp-2">
                      {ach.title}
                    </div>
                    <div className="text-[11px] font-semibold text-amber-400">{ach.position}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{ach.year}</div>
                  </Link>
                ))}
              </div>

              {/* Right: 3D Layered Certificates Display */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center">
                <div className="relative w-full max-w-[220px] sm:max-w-[240px] aspect-[4/3] rounded-2xl p-4 bg-gradient-to-br from-white/15 to-white/5 border border-white/20 shadow-2xl backdrop-blur-md transform lg:rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="border border-white/10 rounded-xl p-3 h-full flex flex-col justify-between text-center bg-[#08090D]/70">
                    <div className="text-[10px] font-bold tracking-widest text-[#FF6B35] uppercase">
                      Certificate
                    </div>
                    <div className="text-xs font-serif italic text-slate-200">
                      of Outstanding Achievement
                    </div>
                    <div className="w-8 h-8 mx-auto rounded-full bg-[#FF6B35] flex items-center justify-center text-white font-black text-xs shadow-[0_0_15px_rgba(255,107,53,0.6)]">
                      CT
                    </div>
                    <div className="text-[9px] text-slate-400">Verified by Hackathon Council</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FEATURED PROJECTS - Matching Reference Image                 */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
                <span className="text-[#FF6B35] font-black">//</span> Featured Projects
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mt-1">
                Real-World Solutions. Real Impact.
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B35] hover:text-[#ff8152] transition-colors group"
            >
              <span>View All Projects</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* 4 Featured Project Cards with 3D Tilt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {projects.slice(0, 4).map((project) => {
              const statusBadges: Record<string, { label: string; color: string }> = {
                live: { label: "Live", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" },
                delivered: { label: "Completed", color: "bg-amber-500/20 text-amber-400 border-amber-500/40" },
                in_development: { label: "In Development", color: "bg-blue-500/20 text-blue-400 border-blue-500/40" },
                prototype: { label: "Prototype", color: "bg-purple-500/20 text-purple-400 border-purple-500/40" },
              };
              const badge = statusBadges[project.status] || statusBadges.live;

              return (
                <Card3D key={project.slug} depth={15}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="block h-full rounded-3xl bg-[#0E1015]/90 border border-white/10 overflow-hidden hover:border-[#FF6B35]/50 transition-all duration-300 group flex flex-col justify-between"
                  >
                    {/* Project Screen / Device Mockup */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E1015] via-transparent to-transparent opacity-90" />

                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border tracking-wider flex items-center gap-1 ${badge.color}`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                          {badge.label}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-1">
                        <h3 className="text-base sm:text-lg font-black text-white group-hover:text-[#FF6B35] transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {project.tagline || project.shortOverview}
                        </p>
                      </div>

                      {/* Tech Stack + Arrow Link */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {project.technologies?.slice(0, 3).map((tech: string) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="w-7 h-7 rounded-full bg-white/5 group-hover:bg-[#FF6B35] text-slate-400 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </Card3D>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* FLEXIBLE PRICING SECTION - Matching Reference Image          */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-16">
          <div className="mb-8 sm:mb-10 text-left">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Flexible Pricing for Every Idea.
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
              Choose a plan that fits your requirement or get a custom quote for your project.
            </p>
          </div>

          {/* 4 Pricing Cards: Portfolio (₹1,399), Business (₹4,999), Web App (₹9,999), Custom */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {/* Card 1: Portfolio Website */}
            <Card3D depth={14}>
              <div className="h-full rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/40 p-6 flex flex-col justify-between space-y-6 transition-all">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Portfolio Website</h3>
                    <div className="text-[11px] text-slate-400 mt-0.5">Starting at</div>
                    <div className="text-3xl font-black text-[#FF6B35] mt-1">₹1,399</div>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>1-5 Pages</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Responsive Design</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Speed Optimized</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/build-your-project?pkg=starter"
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-slate-200 bg-white/5 hover:bg-[#FF6B35] hover:text-white border border-white/10 hover:border-transparent transition-all"
                >
                  Choose Starter
                </Link>
              </div>
            </Card3D>

            {/* Card 2: Business Website */}
            <Card3D depth={14}>
              <div className="h-full rounded-3xl bg-gradient-to-b from-[#180C07] via-[#12151E] to-[#0E1015] border-2 border-[#FF6B35] p-6 flex flex-col justify-between space-y-6 shadow-[0_0_30px_rgba(255,107,53,0.25)]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">Business Website</h3>
                      <div className="text-[11px] text-slate-400 mt-0.5">Starting at</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#FF6B35] text-white text-[10px] font-black uppercase">
                      Popular
                    </span>
                  </div>
                  <div className="text-3xl font-black text-[#FF6B35]">₹4,999</div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Multi-Page Architecture</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Contact & On-Page SEO</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>WhatsApp Lead Integration</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/build-your-project?pkg=professional"
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-white bg-[#FF6B35] hover:bg-[#ff5514] shadow-md shadow-[#FF6B35]/40 transition-all"
                >
                  Choose Business
                </Link>
              </div>
            </Card3D>

            {/* Card 3: Web Application */}
            <Card3D depth={14}>
              <div className="h-full rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/40 p-6 flex flex-col justify-between space-y-6 transition-all">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Web Application</h3>
                    <div className="text-[11px] text-slate-400 mt-0.5">Starting at</div>
                    <div className="text-3xl font-black text-[#FF6B35] mt-1">₹9,999</div>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Custom Dynamic Features</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Full Admin Panel & DB</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Auth & Payment Integration</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/build-your-project?pkg=business"
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-slate-200 bg-white/5 hover:bg-[#FF6B35] hover:text-white border border-white/10 hover:border-transparent transition-all"
                >
                  Choose Web App
                </Link>
              </div>
            </Card3D>

            {/* Card 4: Custom Solution */}
            <Card3D depth={14}>
              <div className="h-full rounded-3xl bg-gradient-to-br from-[#FF6B35]/20 to-[#12151D] border-2 border-[#FF6B35]/60 p-6 flex flex-col justify-between space-y-6 shadow-xl">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-white">Custom Solution</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      Discuss Your Requirement, Get a Tailored Quote for Enterprise, AI & Cloud apps.
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Dedicated Senior Architect</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF6B35] shrink-0" />
                      <span>Custom Enterprise SLA</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/build-your-project?pkg=enterprise"
                  className="w-full py-2.5 rounded-xl text-center text-xs font-bold text-white bg-gradient-to-r from-[#FF6B35] to-[#FF5514] shadow-md shadow-[#FF6B35]/40 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span>Get Custom Quote</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card3D>
          </div>
        </section>

        {/* ============================================================ */}
        {/* TESTIMONIALS SECTION                                         */}
        {/* ============================================================ */}
        {testimonials && testimonials.length > 0 && (
          <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-12 sm:py-16">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
                Verified Client Reviews
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                What Leaders Say About Us
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {testimonials.slice(0, 3).map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(item.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                      &ldquo;{item.testimonial}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{item.clientName}</div>
                      <div className="text-[11px] text-slate-400">
                        {item.designation}, {item.organization}
                      </div>
                    </div>
                    {item.projectReference && (
                      <span className="text-[10px] font-semibold text-[#FF6B35] px-2.5 py-0.5 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/30">
                        {item.projectReference}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* FINAL CINEMATIC CALL TO ACTION                               */}
        {/* ============================================================ */}
        <section className="relative px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-16 sm:py-20">
          <div className="relative rounded-3xl bg-gradient-to-r from-[#180C07] via-[#12151E] to-[#08090D] border border-[#FF6B35]/40 p-6 sm:p-12 lg:p-16 text-center overflow-hidden shadow-2xl shadow-[#FF6B35]/15">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#FF6B35]/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-5 sm:space-y-6">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/40 text-[#FF6B35] text-xs font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Let&apos;s Build Together
              </span>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
                Your Next Big Idea Starts Here.
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                Whether you need a high-converting website, an AI agent system, or an award-worthy custom software architecture, Creative Tanks is ready to deliver.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
                <Link
                  href="/build-your-project"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs sm:text-sm tracking-wide shadow-[0_0_35px_rgba(255,107,53,0.5)] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>Let&apos;s Discuss Your Project</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#161922] hover:bg-[#1E2330] text-white font-semibold text-xs sm:text-sm border border-white/15 hover:border-[#25D366]/60 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#25D366]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber || "919876543210"} />
    </div>
  );
}
