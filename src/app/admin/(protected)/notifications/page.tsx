"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import EmailTestingConsole from "@/components/admin/EmailTestingConsole";
import { Bell, CheckCheck, Trash2, ExternalLink, Mail } from "lucide-react";

export default function AdminNotificationsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"portal" | "email">("portal");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/notifications?unread=${onlyUnread}`);
      const json = await res.json();
      if (json.success) setItems(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [onlyUnread]);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    showToast("All notifications marked as read");
    load();
  };

  const toggleRead = async (n: any) => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: n._id, isRead: !n.isRead }),
    });
    load();
  };

  const deleteItem = async (id: string) => {
    await fetch(`/api/admin/notifications?id=${id}`, { method: "DELETE" });
    showToast("Notification deleted");
    load();
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Notification &amp; Email Center</h1>
          <p className="text-xs text-[#8B96A5]">
            Real-time alerts, Resend email testing console, and delivery logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setTab("portal")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
              tab === "portal"
                ? "bg-[#FF6B2C] border-[#FF6B2C] text-white"
                : "bg-[#121720] border-[#242C38] text-[#8B96A5]"
            }`}
          >
            In-App Notifications
          </button>
          <button
            onClick={() => setTab("email")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
              tab === "email"
                ? "bg-[#FF6B2C] border-[#FF6B2C] text-white"
                : "bg-[#121720] border-[#242C38] text-[#8B96A5]"
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Resend Email Testing &amp; Logs
          </button>
        </div>
      </div>

      {tab === "email" ? (
        <EmailTestingConsole />
      ) : (
        <>
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setOnlyUnread(!onlyUnread)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                onlyUnread
                  ? "bg-[#FF6B2C]/20 border-[#FF6B2C] text-[#FF6B2C]"
                  : "bg-[#121720] border-[#242C38] text-[#8B96A5]"
              }`}
            >
              {onlyUnread ? "Showing Unread" : "All Notifications"}
            </button>
            <button
              onClick={markAllRead}
              className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark All Read</span>
            </button>
          </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] divide-y divide-[#242C38]">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#8B96A5]">Loading notifications...</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#8B96A5]">No notifications found.</div>
        ) : (
          items.map((n) => (
            <div
              key={n._id}
              className={`p-4 flex items-start justify-between gap-4 ${
                !n.isRead ? "bg-[#FF6B2C]/5" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    !n.isRead
                      ? "bg-[#FF6B2C]/20 text-[#FF6B2C]"
                      : "bg-[#0D1016] text-[#8B96A5]"
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#F5F7FA]">{n.title}</span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#FF6B2C]" />
                    )}
                  </div>
                  <p className="text-xs text-[#8B96A5] mt-0.5">{n.message}</p>
                  <div className="text-[10px] text-[#8B96A5] mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {n.link && (
                  <Link
                    href={n.link}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                    title="Open record"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                <button
                  onClick={() => toggleRead(n)}
                  className="px-2.5 py-1 rounded-lg bg-[#0D1016] border border-[#242C38] text-[10px] text-[#F5F7FA]"
                >
                  {n.isRead ? "Unread" : "Mark Read"}
                </button>
                <button
                  onClick={() => deleteItem(n._id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
        </>
      )}
    </div>
  );
}
