"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ClientProjectNav({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/client/projects/${projectId}`;
  const tabs = [
    { label: "Overview", href: base },
    { label: "Milestones", href: `${base}/milestones` },
    { label: "Tasks", href: `${base}/tasks` },
    { label: "Updates & Timeline", href: `${base}/updates` },
    { label: "Deliverables & Files", href: `${base}/files` },
    { label: "Feedback & Changes", href: `${base}/feedback` },
  ];

  return (
    <div className="flex flex-wrap gap-2 border-b border-[#242C38] pb-3">
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              active
                ? "bg-[#FF6B2C] text-white"
                : "bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
