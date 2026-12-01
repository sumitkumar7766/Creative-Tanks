"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCheck } from "lucide-react";

export default function ClientNotificationsPage() {
  const [items, setItems] = useState<any[]>([]);

  const load = () =>
    fetch("/api/client/notifications")
      .then((r) => r.json())
      .then((j) => j.success && setItems(j.data || []));

  useEffect(() => {
    load();
  }, []);

  const markAllRead = async () => {
    await fetch("/api/client/notifications", { method: "PATCH", body: JSON.stringify({}) });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black">Notifications</h1>
        <button
          onClick={markAllRead}
          className="px-3 py-1.5 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold flex items-center gap-1.5"
        >
          <CheckCheck className="w-3.5 h-3.5 text-[#FF6B2C]" /> Mark All Read
        </button>
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Link
              key={n._id}
              href={n.link || "/client/dashboard"}
              className={`block p-4 rounded-2xl border text-xs ${
                n.isRead
                  ? "bg-[#121720] border-[#242C38] text-[#8B96A5]"
                  : "bg-[#FF6B2C]/10 border-[#FF6B2C]/40 text-white"
              }`}
            >
              <div className="font-bold">{n.title}</div>
              <div className="mt-0.5 text-[#8B96A5]">{n.message}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
