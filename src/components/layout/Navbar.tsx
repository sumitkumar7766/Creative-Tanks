"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Layers,
  Award,
  DollarSign,
  Phone,
  Laptop,
  Smartphone,
  Cpu,
  Cloud,
  PenTool,
  Grid,
  Shield,
  HelpCircle,
} from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdown, setServicesDropdown] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  const serviceItems = [
    { label: "Website Development", href: "/services/website-development", icon: Laptop, price: "From ₹1,399" },
    { label: "Mobile App Development", href: "/services/mobile-app-development", icon: Smartphone, price: "From ₹9,999" },
    { label: "AI & ML Solutions", href: "/services/ai-ml-solutions", icon: Cpu, price: "From ₹14,999" },
    { label: "SaaS Development", href: "/services/saas-development", icon: Cloud, price: "From ₹19,999" },
    { label: "UI/UX Design", href: "/services/ui-ux-design", icon: PenTool, price: "From ₹3,999" },
    { label: "Custom Software", href: "/services/custom-software", icon: Grid, price: "From ₹7,999" },
  ];

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Achievements", href: "/achievements" },
    { label: "Projects", href: "/projects" },
    {
      label: "Services",
      href: "/services",
      hasDropdown: true,
      items: serviceItems,
    },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#08090D]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl py-3"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-[#08090D] border border-[#FF6B35]/40 transition-transform duration-300 group-hover:scale-105 shadow-[0_0_20px_rgba(255,107,53,0.4)]">
              <img
                src="/images/logo.png"
                alt="Creative Tanks Logo"
                className="w-full h-full object-contain p-0.5"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-black tracking-wider text-white leading-none group-hover:text-[#FF6B35] transition-colors">
                CREATIVE
              </span>
              <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] text-[#A1A1AA] leading-tight">
                TANKS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

              if (link.hasDropdown) {
                return (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setServicesDropdown(true)}
                    onMouseLeave={() => setServicesDropdown(false)}
                  >
                    <Link
                      href={link.href}
                      className={`px-3.5 py-2 rounded-full text-xs xl:text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive
                          ? "bg-[#FF6B35]/20 text-[#FF6B35] border border-[#FF6B35]/40 shadow-[0_0_15px_rgba(255,107,53,0.2)]"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          servicesDropdown ? "rotate-180 text-[#FF6B35]" : ""
                        }`}
                      />
                    </Link>

                    {/* Services Dropdown */}
                    {servicesDropdown && (
                      <div className="absolute top-full left-0 mt-2 w-72 rounded-2xl bg-[#0E1015]/95 backdrop-blur-2xl border border-white/10 p-2.5 shadow-2xl shadow-black/80 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-[#FF6B35] font-bold px-3 py-1.5 border-b border-white/5 mb-1">
                          Our Engineering Services
                        </div>
                        {link.items?.map((item) => {
                          const Icon = item.icon;
                          const isItemActive = pathname === item.href;
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                                isItemActive
                                  ? "bg-[#FF6B35]/20 text-[#FF6B35] border border-[#FF6B35]/30"
                                  : "text-slate-300 hover:text-white hover:bg-white/5"
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Icon className="w-4 h-4 text-[#FF6B35]" />
                                <span>{item.label}</span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-500">
                                {item.price}
                              </span>
                            </Link>
                          );
                        })}
                        <div className="pt-2 mt-1 border-t border-white/5">
                          <Link
                            href="/services"
                            className="block text-center text-[11px] font-bold text-[#FF6B35] hover:underline py-1"
                          >
                            Explore All 12 Services →
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-full text-xs xl:text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#FF6B35]/20 text-[#FF6B35] border border-[#FF6B35]/40 shadow-[0_0_15px_rgba(255,107,53,0.2)]"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/client/login"
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-full border border-white/10 bg-white/5 hover:border-[#FF6B35]/40 transition-colors"
            >
              Client Portal
            </Link>
            <Link
              href="/team/login"
              className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-full border border-white/10 bg-white/5 hover:border-[#FF6B35]/40 transition-colors"
            >
              Team Workspace
            </Link>
            <Link
              href="/build-your-project"
              className="relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs xl:text-sm font-bold text-white bg-gradient-to-r from-[#FF6B35] to-[#FF5514] hover:shadow-[0_0_25px_rgba(255,107,53,0.5)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl bg-white/5 text-slate-200 hover:text-white border border-white/10 active:scale-95 transition-all"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-[#FF6B35]" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[60px] sm:top-[68px] bottom-0 bg-[#08090D]/95 backdrop-blur-2xl border-t border-white/10 p-5 sm:p-6 overflow-y-auto animate-in fade-in slide-in-from-top-4 duration-200 z-50">
          <div className="flex flex-col gap-2 max-w-lg mx-auto">
            {navLinks.map((link) => {
              const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

              if (link.hasDropdown) {
                return (
                  <div key={link.label} className="rounded-2xl bg-white/5 border border-white/5 overflow-hidden">
                    <button
                      onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                      className="w-full px-4 py-3 text-sm font-semibold text-slate-200 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        <span>{link.label}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF6B35]/20 text-[#FF6B35] font-mono">
                          12 Available
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          mobileServicesOpen ? "rotate-180 text-[#FF6B35]" : "text-slate-400"
                        }`}
                      />
                    </button>

                    {mobileServicesOpen && (
                      <div className="px-3 pb-3 pt-1 space-y-1 border-t border-white/5">
                        {link.items?.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 text-xs text-slate-300 active:bg-[#FF6B35]/20"
                            >
                              <div className="flex items-center gap-2">
                                <Icon className="w-3.5 h-3.5 text-[#FF6B35]" />
                                <span>{item.label}</span>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono">
                                {item.price}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-2xl text-sm font-semibold flex items-center justify-between transition-all ${
                    isActive
                      ? "bg-[#FF6B35]/20 text-[#FF6B35] border border-[#FF6B35]/40"
                      : "text-slate-200 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="w-4 h-4 opacity-40" />
                </Link>
              );
            })}

            {/* Mobile Actions */}
            <div className="pt-4 mt-2 border-t border-white/10 flex flex-col gap-3">
              <Link
                href="/build-your-project"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-[#FF6B35] to-[#FF5514] shadow-lg shadow-[#FF6B35]/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build Your Project (3D)</span>
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/client/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl font-semibold text-xs text-slate-200 border border-white/10 bg-white/5"
                >
                  Client Portal
                </Link>
                <Link
                  href="/team/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 rounded-xl font-semibold text-xs text-slate-200 border border-white/10 bg-white/5"
                >
                  Team Workspace
                </Link>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl font-medium text-xs text-slate-300 border border-white/10 bg-white/5"
                >
                  Contact Us
                </Link>
                <Link
                  href="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl font-medium text-xs text-slate-400 hover:text-white border border-white/10 bg-white/5"
                >
                  Admin Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
