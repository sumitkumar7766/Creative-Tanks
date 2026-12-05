import React from "react";
import {
  MessageSquare,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Shield,
  Heart,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, InstagramIcon } from "@/components/shared/BrandIcons";

export default function Footer({ settings }: { settings?: any }) {
  const brandLogo = settings?.logo || "/images/logo.png";
  const tagline = settings?.tagline || "We Build. We Innovate. We Deliver.";
  const footerSummary =
    settings?.footer?.tagline ||
    "Turning bold ideas into powerful digital experiences through world-class engineering, hackathon-winning innovation, and 3D web craft.";
  const copyrightText = settings?.footer?.copyrightText || "© 2026 Creative Tanks. All rights reserved.";
  const contactEmail = settings?.email || "creativetanksteam@gmail.com";
  const contactPhone = settings?.phone || "+91 62044 14757";
  const whatsappDigits = (settings?.whatsappNumber || "916204414757").replace(/[^0-9]/g, "");
  const githubUrl = settings?.githubUrl || "https://github.com/creativetanks";
  const linkedinUrl = settings?.linkedinUrl || "https://linkedin.com/company/creativetanks";
  const instagramUrl = settings?.instagramUrl || "https://instagram.com/creativetanks";
  const address = settings?.address || "Tech City, Innovation Hub, India";

  return (
    <footer className="relative bg-[#06070A] border-t border-white/10 pt-16 pb-12 overflow-hidden">
      {/* Subtle volcanic background ambient gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-b from-[#FF6B35]/10 to-transparent blur-3xl pointer-events-none" />

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#08090D] border border-[#FF6B35]/40 shadow-[0_0_20px_rgba(255,107,53,0.35)]">
                <img
                  src={brandLogo}
                  alt="Creative Tanks Logo"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-wider text-white">CREATIVE</span>
                <span className="text-xs font-bold tracking-[0.25em] text-[#A1A1AA]">TANKS</span>
              </div>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              &ldquo;{tagline}&rdquo;
              <br />
              {footerSummary}
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#25D366] hover:border-[#25D366]/40 hover:bg-[#25D366]/10 transition-all"
                title="WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/40 hover:bg-white/10 transition-all"
                title="GitHub"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#0A66C2] hover:border-[#0A66C2]/40 hover:bg-[#0A66C2]/10 transition-all"
                title="LinkedIn"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#E4405F] hover:border-[#E4405F]/40 hover:bg-[#E4405F]/10 transition-all"
                title="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="/" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="/about" className="hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="/achievements" className="hover:text-white transition-colors">
                  Hackathon Awards
                </a>
              </li>
              <li>
                <a href="/projects" className="hover:text-white transition-colors">
                  Portfolio & Case Studies
                </a>
              </li>
              <li>
                <a href="/pricing" className="hover:text-white transition-colors">
                  Pricing & Packages
                </a>
              </li>
              <li>
                <a href="/build-your-project" className="hover:text-white transition-colors">
                  3D Requirement Builder
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">Services</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a href="/services/website-development" className="hover:text-white transition-colors">
                  Website Development
                </a>
              </li>
              <li>
                <a href="/services/mobile-app-development" className="hover:text-white transition-colors">
                  Mobile App Development
                </a>
              </li>
              <li>
                <a href="/services/ai-ml-solutions" className="hover:text-white transition-colors">
                  AI & ML Solutions
                </a>
              </li>
              <li>
                <a href="/services/saas-development" className="hover:text-white transition-colors">
                  SaaS Platforms
                </a>
              </li>
              <li>
                <a href="/services/ui-ux-design" className="hover:text-white transition-colors">
                  UI/UX & 3D Design
                </a>
              </li>
              <li>
                <a href="/services/custom-software" className="hover:text-white transition-colors">
                  Custom Software
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6B35]">Contact</h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#FF6B35]" />
                <span>{contactEmail}</span>
              </a>
              <a
                href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#FF6B35]" />
                <span>{contactPhone}</span>
              </a>
              <div className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-[#FF6B35] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-4">
              <a
                href="/client/login"
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-[#FF6B35] transition-colors"
              >
                <span>Client Portal</span>
              </a>
              <a
                href="/team/login"
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-[#FF6B35] transition-colors"
              >
                <span>Team Workspace</span>
              </a>
              <a
                href="/admin/login"
                className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                <Shield className="w-3 h-3 text-slate-600" />
                <span>Admin Portal</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-6">
            <a href="/privacy-policy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </a>
            <a href="/terms" className="hover:text-slate-300 transition-colors">
              Terms & Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
