"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquareText,
  FolderGit2,
  Trophy,
  Server,
  DollarSign,
  Settings,
  Image,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Shield,
} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileSidebar, setMobileSidebar] = useState(false);

  // If on login page, render without sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (e) {
      router.push("/admin/login");
    }
  };

  const navItems = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Enquiries CRM", href: "/admin/enquiries", icon: MessageSquareText },
    { label: "Projects CMS", href: "/admin/projects", icon: FolderGit2 },
    { label: "Achievements", href: "/admin/achievements", icon: Trophy },
    { label: "Services", href: "/admin/services", icon: Server },
    { label: "Pricing Packages", href: "/admin/packages", icon: DollarSign },
    { label: "Media Assets", href: "/admin/media", icon: Image },
    { label: "Website Settings", href: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#08090D] text-white flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col justify-between bg-[#0E1015] border-r border-white/10 p-5 shrink-0">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF6B35] to-[#B3390B] p-[2px] shadow-[0_0_15px_rgba(255,107,53,0.35)]">
              <div className="w-full h-full bg-[#08090D] rounded-[10px] flex items-center justify-center font-black text-sm">
                <span className="text-[#FF6B35]">C</span>
                <span className="text-white">T</span>
              </div>
            </div>
            <div>
              <div className="text-sm font-black text-white">CREATIVE TANKS</div>
              <div className="text-[10px] font-mono text-[#FF6B35] font-bold">ADMIN CONSOLE</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#FF6B35] text-white shadow-md shadow-[#FF6B35]/30"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="space-y-2 pt-4 border-t border-white/10">
          <a
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-[#FF6B35]" />
              <span>View Live Website</span>
            </span>
          </a>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-[#0E1015]/80 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebar(!mobileSidebar)}
              className="lg:hidden p-2 rounded-lg bg-white/5 text-slate-300"
            >
              {mobileSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="text-xs font-mono text-slate-400">
              Session: <strong className="text-white">Super Admin</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono text-slate-400">System Healthy</span>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileSidebar && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#08090D]/95 backdrop-blur-xl p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-white">CT Admin</span>
              <button
                onClick={() => setMobileSidebar(false)}
                className="p-2 rounded-lg bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="space-y-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebar(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10"
                >
                  <item.icon className="w-5 h-5 text-[#FF6B35]" />
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-3 rounded-xl bg-red-500/20 text-red-400 font-bold text-xs"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
