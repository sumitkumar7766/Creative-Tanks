"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ToastProvider, useToast } from "./ToastContext";
import { canAccessSection } from "@/lib/permissions";
import {
  LayoutDashboard,
  BarChart3,
  FolderGit2,
  Trophy,
  Server,
  Users,
  Quote,
  MessageSquareText,
  Briefcase,
  DollarSign,
  Sliders,
  FileEdit,
  Image as ImageIcon,
  Globe,
  Bell,
  ShieldCheck,
  History,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  KeyRound,
  User as UserIcon,
  CheckSquare,
  Calendar as CalendarIcon,
  Star,
  CalendarRange,
  Archive,
} from "lucide-react";

export interface AdminUserProp {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  avatar?: string;
}

interface AdminShellProps {
  user: AdminUserProp;
  pendingEnquiriesCount: number;
  unreadNotificationsCount: number;
  children: React.ReactNode;
}

function AdminShellInner({
  user,
  pendingEnquiriesCount,
  unreadNotificationsCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  // Global search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Record<string, any[]> | null>(null);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Notifications popover state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(unreadNotificationsCount);

  // Change password form
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", name: user.name });
  const [pwdSaving, setPwdSaving] = useState(false);

  // Keyboard shortcut Cmd/Ctrl+K for global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setSearchResults(null);
        setQuickCreateOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounced server-side global search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data.success) setSearchResults(data.data);
      } catch {
        // ignore
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadNotifications = async () => {
    try {
      const res = await fetch("/api/admin/notifications");
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast("All notifications marked as read");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwdForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
        setPasswordModalOpen(false);
        setPwdForm((p) => ({ ...p, currentPassword: "", newPassword: "" }));
        router.refresh();
      } else {
        showToast(data.error || "Update failed", "error");
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const navGroups: {
    group: string;
    items: {
      label: string;
      href: string;
      icon: React.ComponentType<{ className?: string }>;
      section: Parameters<typeof canAccessSection>[1];
      badge?: number;
    }[];
  }[] = [
    {
      group: "Main",
      items: [
        { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, section: "dashboard" as const },
        { label: "Analytics", href: "/admin/analytics", icon: BarChart3, section: "analytics" as const },
      ],
    },
    {
      group: "Portfolio",
      items: [
        { label: "Projects", href: "/admin/projects", icon: FolderGit2, section: "projects" as const },
        { label: "Events & Competitions", href: "/admin/events", icon: CalendarRange, section: "events" as const },
        { label: "Event Archive", href: "/admin/events/archive", icon: Archive, section: "events" as const },
        { label: "Tasks & Workload", href: "/admin/tasks", icon: CheckSquare, section: "tasks" as const },
        { label: "Hackathons", href: "/admin/hackathons", icon: Trophy, section: "hackathons" as const },
        { label: "Achievements", href: "/admin/achievements", icon: Trophy, section: "achievements" as const },
        { label: "Services", href: "/admin/services", icon: Server, section: "services" as const },
        { label: "Team", href: "/admin/team", icon: Users, section: "team" as const },
        { label: "Client Reviews", href: "/admin/reviews", icon: Star, section: "reviews" as const },
        { label: "Testimonials", href: "/admin/testimonials", icon: Quote, section: "testimonials" as const },
        { label: "Calendar", href: "/admin/calendar", icon: CalendarIcon, section: "calendar" as const },
      ],
    },
    {
      group: "Business",
      items: [
        {
          label: "Enquiries",
          href: "/admin/enquiries",
          icon: MessageSquareText,
          section: "enquiries" as const,
          badge: pendingEnquiriesCount,
        },
        { label: "Clients", href: "/admin/clients", icon: Briefcase, section: "clients" as const },
        { label: "Pricing & Packages", href: "/admin/packages", icon: DollarSign, section: "packages" as const },
        { label: "Pricing Rules", href: "/admin/pricing-rules", icon: Sliders, section: "pricing_rules" as const },
      ],
    },
    {
      group: "Content",
      items: [
        { label: "Website Content", href: "/admin/content", icon: FileEdit, section: "content" as const },
        { label: "Media Library", href: "/admin/media", icon: ImageIcon, section: "media" as const },
        { label: "SEO Manager", href: "/admin/content/seo", icon: Globe, section: "seo" as const },
      ],
    },
    {
      group: "System",
      items: [
        {
          label: "Notifications",
          href: "/admin/notifications",
          icon: Bell,
          section: "notifications" as const,
          badge: unreadCount,
        },
        { label: "Users", href: "/admin/users", icon: UserIcon, section: "users" as const },
        { label: "Roles", href: "/admin/roles", icon: ShieldCheck, section: "roles" as const },
        { label: "Activity Logs", href: "/admin/activity-logs", icon: History, section: "activity_logs" as const },
        { label: "Settings", href: "/admin/settings", icon: Settings, section: "settings" as const },
      ],
    },
  ];

  // Breadcrumb generation
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => ({
    label: seg.replace(/-/g, " "),
    href: "/" + segments.slice(0, idx + 1).join("/"),
  }));

  const quickCreateLinks = [
    { label: "New Event", href: "/admin/events?new=1", icon: CalendarRange },
    { label: "New Project", href: "/admin/projects/create", icon: FolderGit2 },
    { label: "New Achievement", href: "/admin/achievements/create", icon: Trophy },
    { label: "New Service", href: "/admin/services/create", icon: Server },
    { label: "New Package", href: "/admin/packages/create", icon: DollarSign },
    { label: "New Client", href: "/admin/clients?new=1", icon: Briefcase },
    { label: "New Testimonial", href: "/admin/testimonials?new=1", icon: Quote },
    { label: "New Team Member", href: "/admin/team?new=1", icon: Users },
  ];

  const renderSidebarLinks = (isMobile = false) => (
    <div className="space-y-5">
      {navGroups.map((group) => {
        const visibleItems = group.items.filter((item) => canAccessSection(user.role, item.section));
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.group} className="space-y-1">
            {(!collapsed || isMobile) && (
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#8B96A5]">
                {group.group}
              </div>
            )}
            <div className="space-y-0.5">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin/content"
                    ? pathname === "/admin/content"
                    : pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed && !isMobile ? item.label : undefined}
                    onClick={() => isMobile && setMobileOpen(false)}
                    className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      active
                        ? "bg-[#FF6B2C]/15 text-[#FF6B2C] border border-[#FF6B2C]/30"
                        : "text-[#8B96A5] hover:text-[#F5F7FA] hover:bg-white/[0.04] border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? "text-[#FF6B2C]" : "text-[#8B96A5] group-hover:text-[#F5F7FA]"
                        }`}
                      />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </div>
                    {(!collapsed || isMobile) && item.badge !== undefined && item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#FF6B2C] text-white text-[10px] font-bold font-mono leading-none">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F5F7FA] flex">
      {/* Desktop Persistent Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col justify-between bg-[#0D1016] border-r border-[#242C38] transition-all duration-200 shrink-0 ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="h-16 px-4 border-b border-[#242C38] flex items-center justify-between shrink-0">
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#08090D] border border-[#FF6B2C]/40 shrink-0">
                <img
                  src="/images/logo.png"
                  alt="Creative Tanks"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              {!collapsed && (
                <div className="truncate">
                  <div className="text-xs font-black tracking-wide text-[#F5F7FA]">
                    CREATIVE TANKS
                  </div>
                  <div className="text-[9px] font-mono text-[#FF6B2C] font-bold">
                    CONTROL CENTER
                  </div>
                </div>
              )}
            </Link>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg hover:bg-white/5 text-[#8B96A5] hover:text-white"
              title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3">{renderSidebarLinks(false)}</div>

          <div className="p-3 border-t border-[#242C38] space-y-1 shrink-0">
            <a
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-[#8B96A5] hover:text-white hover:bg-white/5 transition-colors"
              title="View Public Website"
            >
              <ExternalLink className="w-4 h-4 text-[#FF6B2C] shrink-0" />
              {!collapsed && <span>Live Public Site</span>}
            </a>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Control Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#0D1016]/95 backdrop-blur-md border-b border-[#242C38] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#121720] border border-[#242C38] text-[#F5F7FA]"
              aria-label="Open Navigation"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Breadcrumbs */}
            <nav className="hidden sm:flex items-center gap-1.5 text-xs capitalize truncate">
              {breadcrumbs.map((b, i) => (
                <React.Fragment key={b.href}>
                  {i > 0 && <span className="text-[#8B96A5]">/</span>}
                  <Link
                    href={b.href}
                    className={`truncate ${
                      i === breadcrumbs.length - 1
                        ? "text-[#F5F7FA] font-semibold"
                        : "text-[#8B96A5] hover:text-white"
                    }`}
                  >
                    {b.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>

          {/* Global Debounced Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects, enquiries, clients... (⌘K)"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] placeholder-[#8B96A5] focus:border-[#FF6B2C] focus:outline-none"
            />
            {searchResults && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl bg-[#121720] border border-[#242C38] shadow-2xl p-3 max-h-96 overflow-y-auto z-50 space-y-3">
                {searching ? (
                  <div className="text-xs text-[#8B96A5] p-2">Searching...</div>
                ) : Object.values(searchResults).every((arr) => arr.length === 0) ? (
                  <div className="text-xs text-[#8B96A5] p-2">No matching records found.</div>
                ) : (
                  Object.entries(searchResults).map(([group, items]) => {
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={group} className="space-y-1">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B2C] px-2">
                          {group}
                        </div>
                        {items.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => {
                              setSearchQuery("");
                              setSearchResults(null);
                            }}
                            className="block px-2.5 py-2 rounded-lg hover:bg-white/5 transition-colors"
                          >
                            <div className="text-xs font-semibold text-[#F5F7FA]">{item.title}</div>
                            <div className="text-[11px] text-[#8B96A5]">{item.subtitle}</div>
                          </Link>
                        ))}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Right Controls: Quick Create, Notifications, Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Create Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setQuickCreateOpen(!quickCreateOpen);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Quick Create</span>
              </button>

              {quickCreateOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#121720] border border-[#242C38] shadow-2xl p-1.5 z-50">
                  {quickCreateLinks.map((q) => (
                    <Link
                      key={q.href}
                      href={q.href}
                      onClick={() => setQuickCreateOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#F5F7FA] hover:bg-white/5"
                    >
                      <q.icon className="w-3.5 h-3.5 text-[#FF6B2C]" />
                      <span>{q.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  setQuickCreateOpen(false);
                  setProfileOpen(false);
                  if (next) loadNotifications();
                }}
                className="relative p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#F5F7FA] hover:border-[#FF6B2C]/50 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[#FF6B2C] text-[9px] font-bold text-white leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#121720] border border-[#242C38] shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#242C38] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#F5F7FA]">Notifications</span>
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-[#FF6B2C] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#242C38]">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#8B96A5]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <Link
                          key={n._id}
                          href={n.link || "/admin/notifications"}
                          onClick={() => setNotifOpen(false)}
                          className={`block p-3 hover:bg-white/5 transition-colors ${
                            !n.isRead ? "bg-[#FF6B2C]/5" : ""
                          }`}
                        >
                          <div className="text-xs font-semibold text-[#F5F7FA]">{n.title}</div>
                          <div className="text-[11px] text-[#8B96A5] line-clamp-2 mt-0.5">
                            {n.message}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                  <Link
                    href="/admin/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="block py-2.5 text-center text-xs font-semibold text-[#FF6B2C] border-t border-[#242C38] hover:bg-white/5"
                  >
                    Open Notification Center
                  </Link>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setQuickCreateOpen(false);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-[#FF6B2C]/20 text-[#FF6B2C] flex items-center justify-center text-xs font-black">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-[11px] font-bold text-[#F5F7FA] leading-none">
                    {user.name.split(" ")[0]}
                  </div>
                  <div className="text-[9px] text-[#8B96A5] capitalize leading-tight">
                    {user.role.replace(/_/g, " ")}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#8B96A5]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#121720] border border-[#242C38] shadow-2xl p-2 z-50 space-y-1">
                  <div className="px-3 py-2 border-b border-[#242C38]">
                    <div className="text-xs font-bold text-[#F5F7FA] truncate">{user.name}</div>
                    <div className="text-[11px] text-[#8B96A5] truncate">{user.email}</div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setPasswordModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#F5F7FA] hover:bg-white/5"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#FF6B2C]" />
                    <span>Profile & Password</span>
                  </button>
                  <Link
                    href="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#F5F7FA] hover:bg-white/5"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#FF6B2C]" />
                    <span>Account Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#0D1016] border-r border-[#242C38] flex flex-col justify-between h-full z-10">
            <div className="h-16 px-4 border-b border-[#242C38] flex items-center justify-between">
              <span className="text-sm font-black text-[#F5F7FA]">CREATIVE TANKS</span>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-[#8B96A5]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{renderSidebarLinks(true)}</div>
            <div className="p-4 border-t border-[#242C38]">
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-red-500/15 text-red-400 text-xs font-bold"
              >
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Profile & Password Change Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handlePasswordSubmit}
            className="w-full max-w-md rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA]">Account Security & Profile</h3>
              <button type="button" onClick={() => setPasswordModalOpen(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">Display Name</label>
              <input
                type="text"
                value={pwdForm.name}
                onChange={(e) => setPwdForm({ ...pwdForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">Current Password (only to change)</label>
              <input
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8B96A5] mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-[#F5F7FA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pwdSaving}
                className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
              >
                {pwdSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminShell(props: AdminShellProps) {
  return (
    <ToastProvider>
      <AdminShellInner {...props} />
    </ToastProvider>
  );
}
