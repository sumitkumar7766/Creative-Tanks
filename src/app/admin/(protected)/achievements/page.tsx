"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Trophy, Plus, Search, Edit, Trash2, Star, ExternalLink } from "lucide-react";

export default function AdminAchievementsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteItem, setDeleteItem] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/achievements?search=${encodeURIComponent(search)}&limit=50`);
      const json = await res.json();
      if (json.success) setItems(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadItems, 200);
    return () => clearTimeout(t);
  }, [loadItems]);

  const togglePublish = async (item: any) => {
    const res = await fetch(`/api/admin/achievements/${item._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isPublished: !item.isPublished,
        status: !item.isPublished ? "published" : "draft",
      }),
    });
    if ((await res.json()).success) {
      showToast("Publication status updated");
      loadItems();
    }
  };

  const toggleFeatured = async (item: any) => {
    const res = await fetch(`/api/admin/achievements/${item._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !item.featured }),
    });
    if ((await res.json()).success) {
      showToast("Featured status updated");
      loadItems();
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/achievements/${deleteItem._id}`, { method: "DELETE" });
      if ((await res.json()).success) {
        showToast("Achievement deleted");
        loadItems();
      } else showToast("Delete failed", "error");
    } finally {
      setDeleting(false);
      setDeleteItem(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Hackathon & Awards CMS</h1>
          <p className="text-xs text-[#8B96A5]">
            Manage verified hackathon wins, finalists, certificates, and proof URLs.
          </p>
        </div>
        <Link
          href="/admin/achievements/create"
          className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Achievement</span>
        </Link>
      </div>

      <div className="p-3.5 rounded-2xl bg-[#121720] border border-[#242C38]">
        <div className="relative max-w-md">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search achievements, events, organizers..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading achievements...
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] text-[#8B96A5] bg-[#0D1016]">
                <th className="p-3.5 font-semibold">Title & Event</th>
                <th className="p-3.5 font-semibold">Position</th>
                <th className="p-3.5 font-semibold">Year</th>
                <th className="p-3.5 font-semibold">Prize</th>
                <th className="p-3.5 font-semibold text-center">Featured</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <Link
                      href={`/admin/achievements/${item._id}/edit`}
                      className="font-bold text-[#F5F7FA] hover:text-[#FF6B2C]"
                    >
                      {item.title}
                    </Link>
                    <div className="text-[11px] text-[#8B96A5]">{item.eventName}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold">
                      <Trophy className="w-3 h-3" /> {item.position}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[#8B96A5]">{item.year}</td>
                  <td className="p-3.5 text-[#FF9B45] font-semibold">{item.prizeAmount || "—"}</td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => toggleFeatured(item)}
                      className={`p-1.5 rounded-lg ${
                        item.featured ? "text-amber-400" : "text-[#8B96A5]"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${item.featured ? "fill-current" : ""}`} />
                    </button>
                  </td>
                  <td className="p-3.5">
                    <button
                      onClick={() => togglePublish(item)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        item.isPublished
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-slate-500/15 text-slate-400 border-slate-500/30"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`/achievements/${item.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg hover:bg-white/5 text-[#8B96A5] hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        href={`/admin/achievements/${item._id}/edit`}
                        className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() => setDeleteItem(item)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteItem)}
        title="Delete Achievement?"
        description={`Delete "${deleteItem?.title}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
}
