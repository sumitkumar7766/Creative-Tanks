"use client";

import React, { useState, useEffect } from "react";
import Link from "next/navigation";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Layers,
  Award,
  DollarSign,
  Phone,
  Laptop,
} from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdown, setServicesDropdown] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Achievements", href: "/achievements" },
    { label: "Projects", href: "/projects" },
    {
      label: "Services",
      href: "/services",
      hasDropdown: true,
      items: [
        { label: "Website Development", href: "/services/website-development" },
        { label: "Mobile App Development", href: "/services/mobile-app-development" },
        { label: "AI & ML Solutions", href: "/services/ai-ml-solutions" },
        { label: "SaaS Development", href: "/services/saas-development" },
        { label: "UI/UX Design", href: "/services/ui-ux-design" },
        { label: "Custom Software", href: "/services/custom-software" },
      ],
    },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#08090D]/85 backdrop-blur-xl border-b border-white/10 shadow-2xl py-3.5"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Logo matching Reference Image */}
          <a href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF6B35] to-[#B3390B] p-[2px] transition-transform duration-300 group-hover:scale-105 shadow-[0_0_20px_rgba(255,107,53,0.4)]">
              <div className="w-full h-full bg-[#08090D] rounded-[10px] flex items-center justify-center font-black text-lg tracking-tighter">
                <span className="text-[#FF6B35]">C</span>
                <span className="text-white">T</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-black tracking-wider text-white leading-none group-hover:text-[#FF6B35] transition-colors">
                CREATIVE
              </span>
              <span className="text-xs font-bold tracking-[0.25em] text-[#A1A1AA] leading-tight">
                TANKS
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;

              if (link.hasDropdown) {
                return (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setServicesDropdown(true)}
                    onMouseLeave={() => setServicesDropdown(false)}
                  >
                    <a
                      href={link.href}
                      className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          servicesDropdown ? "rotate-180 text-[#FF6B35]" : ""
                        }`}
                      />
                    </a>

                    {/* Services Dropdown */}
                    {servicesDropdown && (
                      <div className="absolute top-full left-0 mt-1 w-64 rounded-2xl bg-[#0E1015]/95 backdrop-blur-2xl border border-white/10 p-2 shadow-2xl shadow-black/80 animate-in fade-in slide-in-from-top-2 duration-200">
                        {link.items?.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            className="block px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 hover:border-l-2 hover:border-[#FF6B35] transition-all"
                          >
                            {item.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={link.label}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#FF6B35]/20 text-[#FF6B35] border border-[#FF6B35]/40 shadow-[0_0_15px_rgba(255,107,53,0.2)]"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href="/build-your-project"
              className="text-xs uppercase tracking-wider font-semibold text-slate-300 hover:text-white px-3 py-2 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B35]" />
              Builder
            </a>
            <a
              href="/build-your-project"
              className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#FF6B35] to-[#FF5514] hover:shadow-[0_0_25px_rgba(255,107,53,0.5)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-white/5 text-slate-300 hover:text-white border border-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 bg-[#08090D]/95 backdrop-blur-2xl border-t border-white/10 p-6 overflow-y-auto">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl text-base font-medium text-slate-200 hover:bg-white/10 hover:text-white flex items-center justify-between"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </a>
            ))}
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              <a
                href="/build-your-project"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-[#FF6B35] to-[#FF5514] shadow-lg shadow-[#FF6B35]/25"
              >
                Start a Project
              </a>
              <a
                href="/admin/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl font-medium text-xs text-slate-400 hover:text-white border border-white/10 bg-white/5"
              >
                Admin Access
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
