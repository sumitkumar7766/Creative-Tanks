"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Check, Loader2, ExternalLink } from "lucide-react";

export default function TeamNotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [markingAll, setMarkingAll] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/team/notifications", { cache: "no-store" });
      const d = await r.json();
      if (d.success) setItems(d.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markAllRead() {
    setMarkingAll(true);
    try {
      await fetch("/api/team/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
    } finally {
      setMarkingAll(false);
    }
  }

  async function markOneRead(id: string) {
    setItems((prev) => prev.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
    await fetch("/api/team/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  const unreadCount = useMemo(() => items.filter((n) => !n.isRead).length, [items]);
  const visibleItems = useMemo(
    () => (filter === "unread" ? items.filter((n) => !n.isRead) : items),
    [items, filter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#FF6B2C]" /> Notifications
          </h1>
          <p className="text-xs text-[#8B96A5] mt-1">
            {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? "" : "s"}` : "You are all caught up"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-[#121720] border border-[#242C38] p-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                filter === "all" ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5] hover:text-white"
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                filter === "unread" ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5] hover:text-white"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={markAllRead}
              className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/40 text-xs font-bold flex items-center gap-1.5 text-white disabled:opacity-60"
            >
              {markingAll ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B2C]" />
              ) : (
                <CheckCheck className="w-4 h-4 text-[#FF6B2C]" />
              )}
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse space-y-2"
            >
              <div className="h-4 w-1/3 bg-[#1E2633] rounded" />
              <div className="h-3 w-2/3 bg-[#1E2633] rounded" />
            </div>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#121720] border border-dashed border-[#242C38] text-center space-y-2">
          <Bell className="w-8 h-8 text-[#FF6B2C] mx-auto" />
          <div className="text-sm font-bold text-white">
            {filter === "unread" ? "No unread notifications" : "No notifications yet"}
          </div>
          <p className="text-xs text-[#8B96A5]">
            Task updates, event invitations, and admin verification notices appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleItems.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border flex flex-wrap justify-between items-start gap-3 transition-colors ${
                n.isRead
                  ? "bg-[#121720] border-[#242C38]"
                  : "bg-[#FF6B2C]/5 border-[#FF6B2C]/35"
              }`}
            >
              <div className="space-y-1 flex-1 min-w-[200px]">
                <div className="flex items-center gap-2">
                  {!n.isRead && (
                    <span className="w-2 h-2 rounded-full bg-[#FF6B2C] shrink-0" />
                  )}
                  <span className="font-bold text-sm text-white">{n.title}</span>
                </div>
                <p className="text-xs text-[#8B96A5]">{n.message}</p>
                <div className="flex items-center gap-3 pt-1">
                  <span className="text-[10px] text-[#64748B]">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                  {n.link && (
                    <Link
                      href={n.link}
                      onClick={() => {
                        if (!n.isRead) void markOneRead(n._id);
                      }}
                      className="text-xs text-[#FF6B2C] hover:underline font-semibold flex items-center gap-1"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markOneRead(n._id)}
                  className="px-2.5 py-1 rounded-lg bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/40 text-[11px] font-bold text-white flex items-center gap-1"
                >
                  <Check className="w-3 h-3 text-[#FF6B2C]" /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
