import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import { getPublicTeamMembers, getWebsiteSettings } from "@/lib/data-provider";
import {
  Sparkles,
  Rocket,
  Target,
  Eye,
  ShieldCheck,
  Code2,
  Users,
  ArrowRight,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/shared/BrandIcons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Creative Tanks | Our Story, Mission & Architects",
  description:
    "Learn about Creative Tanks: our genesis, hackathon heritage, software philosophy, and the world-class engineering team turning bold ideas into digital reality.",
};

export default async function AboutPage() {
  const [team, settings] = await Promise.all([getPublicTeamMembers(), getWebsiteSettings()]);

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

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="page_view" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-16 sm:space-y-20">
        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center justify-center gap-1.5">
            <span className="text-[#FF6B35] font-black">//</span> Who We Are
          </span>
          <h1 className="text-3xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            {settings?.tagline || "We Build. We Innovate. We Deliver."}
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed font-normal">
            {settings?.aboutContent?.intro ||
              "Creative Tanks is a technology-driven innovation and software development collective. Born out of national hackathon victories, we unite deep architectural discipline with cinematic 3D craft to build platforms that scale."}
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="p-6 sm:p-10 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Our Mission</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {settings?.aboutContent?.mission ||
                "To empower visionary startups, entrepreneurs, and institutions with mission-critical software solutions that eliminate operational friction, command brand authority, and deliver measurable commercial impact."}
            </p>
          </div>

          <div className="p-6 sm:p-10 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">Our Vision</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {settings?.aboutContent?.vision ||
                "To become the premier benchmark for high-speed, high-fidelity software engineering where ideas never get stranded in PowerPoint decks, but are rapidly translated into production-ready code."}
            </p>
          </div>
        </div>

        {/* Our Approach / Engineering Principles */}
        <div className="rounded-3xl bg-gradient-to-b from-[#11141D] to-[#0A0C11] border border-white/10 p-6 sm:p-12 space-y-8 shadow-xl">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
              Core Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
              How We Engineer Excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-2xl font-black text-[#FF6B35]">01</div>
              <h3 className="text-sm sm:text-base font-bold text-white">Zero Bloat Architecture</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                We reject heavy, fragile boilerplate. Every line of code serves a clean, audited
                purpose for speed and maintainability.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-2xl font-black text-[#FF6B35]">02</div>
              <h3 className="text-sm sm:text-base font-bold text-white">Production-First Rigor</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                We build actual databases, server-side validation, rate limiting, and secure sessions
                from day one—no fragile prototypes.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-2xl font-black text-[#FF6B35]">03</div>
              <h3 className="text-sm sm:text-base font-bold text-white">Cinematic Aesthetics</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Technical muscle deserves striking beauty. We integrate interactive 3D WebGL,
                seamless Framer micro-interactions, and dark cinematic finishes.
              </p>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="text-2xl font-black text-[#FF6B35]">04</div>
              <h3 className="text-sm sm:text-base font-bold text-white">Transparent Delivery</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct communication with actual lead architects. Live sprint deployments, automated
                WhatsApp alerts, and clear delivery timelines.
              </p>
            </div>
          </div>
        </div>

        {/* Team Members */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
              The Builders
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Meet the Architects</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Passionate engineers, designers, and innovators with proven track records in high-stakes
              hackathons and commercial deployments.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {team.map((member) => {
              const profileHref = `/team/${member.username || member._id}`;
              const displaySkills =
                member.skillItems?.length > 0
                  ? member.skillItems.slice(0, 5).map((s: any) => s.name)
                  : (member.skills || []).slice(0, 5);
              return (
              <div
                key={member._id || member.name}
                className="rounded-3xl bg-[#0E1015]/90 border border-white/10 hover:border-[#FF6B35]/50 overflow-hidden transition-all duration-300 p-6 flex flex-col justify-between space-y-4 group shadow-xl"
              >
                <div className="space-y-4">
                  <Link href={profileHref} className="block aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
                    <img
                      src={member.avatar || "/images/logo.png"}
                      alt={member.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div>
                    <Link href={profileHref} className="block">
                      <h3 className="text-lg font-bold text-white group-hover:text-[#FF6B35] transition-colors">
                        {member.name}
                      </h3>
                    </Link>
                    <div className="text-xs font-medium text-[#FF6B35] mt-0.5">
                      {member.designation}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{member.bio}</p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {displaySkills.map((skill: string) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-[#0A66C2] transition-colors"
                        title="LinkedIn"
                      >
                        <LinkedinIcon className="w-4 h-4" />
                      </a>
                    )}
                    {member.github && (
                      <a
                        href={member.github}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-white transition-colors"
                        title="GitHub"
                      >
                        <GithubIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <Link
                    href={profileHref}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6B35] hover:text-[#ff8a5c] transition-colors"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="p-6 sm:p-12 rounded-3xl bg-gradient-to-r from-[#180C07] via-[#12151E] to-[#08090D] border border-[#FF6B35]/40 text-center space-y-4 shadow-xl">
          <h2 className="text-xl sm:text-3xl font-black text-white">Let&apos;s Build Something Bold</h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            Discuss your requirements with our technical team today and get an actionable delivery plan.
          </p>
          <Link
            href="/build-your-project"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all"
          >
            <span>Start Your Project (3D)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={settings?.whatsappNumber} />
    </div>
  );
}
