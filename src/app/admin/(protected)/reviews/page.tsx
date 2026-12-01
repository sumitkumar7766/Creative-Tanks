"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Star, Download } from "lucide-react";

const TABS = ["all", "pending", "approved", "published", "rejected", "hidden"] as const;

export default function AdminReviewsModerationPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [reviews, setReviews] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkConfirm, setBulkConfirm] = useState<null | string>(null);

  const load = useCallback(() => {
    fetch(`/api/admin/reviews?tab=${tab}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setReviews(j.data || []);
          setSelectedIds([]);
        }
      });
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const moderateSingle = async (id: string, action: string) => {
    const r = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const j = await r.json();
    if (j.success) {
      showToast(`Review ${action}`);
      load();
    } else showToast(j.error || "Failed", "error");
  };

  const executeBulk = async () => {
    if (!bulkConfirm) return;
    const r = await fetch("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action: bulkConfirm, confirmBulk: true }),
    });
    const j = await r.json();
    if (j.success) {
      showToast(j.message);
      load();
    } else showToast(j.error || "Bulk action failed", "error");
    setBulkConfirm(null);
  };

  const exportCsv = () => {
    const target = reviews.filter((r) => selectedIds.length === 0 || selectedIds.includes(r._id));
    const csv = [
      ["Client", "Organization", "Project", "Rating", "Status", "Published", "Review"].join(","),
      ...target.map((r) =>
        [
          `"${(r.clientName || "").replace(/"/g, '""')}"`,
          `"${(r.organization || "").replace(/"/g, '""')}"`,
          `"${(r.projectReference || "").replace(/"/g, '""')}"`,
          r.rating,
          r.status,
          r.isPublished,
          `"${(r.testimonial || "").replace(/"/g, '""')}"`,
        ].join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "creative-tanks-reviews.csv";
    a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black">Client Review Moderation</h1>
          <p className="text-xs text-[#8B96A5]">
            Client submissions remain private until explicitly approved and published.
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-[#FF6B2C]" /> Export CSV
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize ${
              tab === t ? "bg-[#FF6B2C] text-white" : "bg-[#121720] border border-[#242C38] text-[#8B96A5]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Bulk Bar */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold">{selectedIds.length} reviews selected</span>
          <div className="flex flex-wrap gap-2">
            {["approve", "publish", "unpublish", "hide", "reject"].map((act) => (
              <button
                key={act}
                onClick={() => setBulkConfirm(act)}
                className="px-3 py-1 rounded-lg bg-[#121720] border border-[#242C38] font-bold capitalize hover:border-[#FF6B2C]"
              >
                {act}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
            No reviews in this tab.
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(r._id)}
                    onChange={(e) =>
                      setSelectedIds(
                        e.target.checked
                          ? [...selectedIds, r._id]
                          : selectedIds.filter((x) => x !== r._id)
                      )
                    }
                    className="mt-1 accent-[#FF6B2C]"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{r.clientName}</span>
                      <span className="text-[#8B96A5]">({r.organization})</span>
                      <span className="text-amber-400 font-bold inline-flex items-center gap-0.5">
                        {r.rating} <Star className="w-3 h-3 fill-amber-400" />
                      </span>
                    </div>
                    {r.projectReference && (
                      <div className="text-[11px] text-[#FF6B2C]">Project: {r.projectReference}</div>
                    )}
                    <p className="text-white mt-1.5 leading-relaxed">&ldquo;{r.testimonial}&rdquo;</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => moderateSingle(r._id, "approve")} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold">
                    Approve
                  </button>
                  <button onClick={() => moderateSingle(r._id, "publish")} className="px-2.5 py-1 rounded bg-[#FF6B2C] text-white font-bold">
                    Publish
                  </button>
                  <button onClick={() => moderateSingle(r._id, "unpublish")} className="px-2.5 py-1 rounded bg-[#0D1016] border border-[#242C38] text-[#8B96A5]">
                    Unpublish
                  </button>
                  <button onClick={() => moderateSingle(r._id, "hide")} className="px-2.5 py-1 rounded bg-[#0D1016] border border-[#242C38] text-amber-400">
                    Hide
                  </button>
                  <button onClick={() => moderateSingle(r._id, "reject")} className="px-2.5 py-1 rounded bg-red-600/20 border border-red-500/40 text-red-400">
                    Reject
                  </button>
                  <button onClick={() => moderateSingle(r._id, "feature")} className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-bold">
                    {r.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(bulkConfirm)}
        title={`Confirm Bulk "${bulkConfirm}"`}
        description={`Apply "${bulkConfirm}" to ${selectedIds.length} selected review(s)?`}
        onConfirm={executeBulk}
        onCancel={() => setBulkConfirm(null)}
      />
    </div>
  );
}
