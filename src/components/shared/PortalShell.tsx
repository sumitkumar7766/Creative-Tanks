"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  UserCheck,
  Bell,
  LogOut,
  CheckSquare,
  Trophy,
  Award,
  Calendar,
  Briefcase,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: "dashboard" | "projects" | "tasks" | "hackathons" | "achievements" | "portfolio" | "calendar" | "profile" | "notifications";
  badge?: number;
}

const ICONS = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  tasks: CheckSquare,
  hackathons: Trophy,
  achievements: Award,
  portfolio: Briefcase,
  calendar: Calendar,
  profile: UserCheck,
  notifications: Bell,
};

export default function PortalShell({
  portalTitle,
  portalBadge,
  userName,
  userSub,
  logoutEndpoint,
  navItems,
  children,
}: {
  portalTitle: string;
  portalBadge: string;
  userName: string;
  userSub: string;
  logoutEndpoint: string;
  navItems: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await fetch(logoutEndpoint, { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const renderLinks = (closeOnClick = false) => (
    <div className="space-y-1">
      {navItems.map((item) => {
        const Icon = ICONS[item.icon];
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => closeOnClick && setMobileOpen(false)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
              active
                ? "bg-[#FF6B2C]/15 text-[#FF6B2C] border border-[#FF6B2C]/30"
                : "text-[#8B96A5] hover:text-[#F5F7FA] hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#FF6B2C] text-white text-[10px] font-bold">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F5F7FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col justify-between bg-[#0D1016] border-r border-[#242C38] shrink-0">
        <div>
          <div className="h-16 px-4 border-b border-[#242C38] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#08090D] border border-[#FF6B2C]/40">
              <img src="/images/logo.png" alt="Creative Tanks" className="w-full h-full object-contain p-0.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black tracking-wide truncate">{portalTitle}</div>
              <div className="text-[10px] text-[#FF6B2C] font-semibold uppercase tracking-wider">
                {portalBadge}
              </div>
            </div>
          </div>
          <nav className="p-3">{renderLinks()}</nav>
        </div>

        <div className="p-3 border-t border-[#242C38] space-y-2">
          <div className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38]">
            <div className="text-xs font-bold truncate">{userName}</div>
            <div className="text-[10px] text-[#8B96A5] truncate">{userSub}</div>
          </div>
          <Link
            href="/"
            className="w-full px-3 py-2 rounded-xl text-xs text-[#8B96A5] hover:text-white hover:bg-white/[0.04] flex items-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Public Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 bg-[#0D1016] border-r border-[#242C38] p-4 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-black">{portalTitle}</span>
                <button onClick={() => setMobileOpen(false)} className="text-[#8B96A5]">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderLinks(true)}
            </div>
            <button
              onClick={handleLogout}
              className="w-full px-3 py-2 rounded-xl text-xs text-red-400 bg-red-500/10 flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-[#242C38] bg-[#0D1016]/80 backdrop-blur flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#242C38] text-[#8B96A5]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold text-[#8B96A5] hidden sm:inline">
              Creative Tanks Agency OS
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#8B96A5] hidden sm:inline">{userName}</span>
            <span className="px-2.5 py-1 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 text-[#FF6B2C] text-[10px] font-bold">
              {portalBadge}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
