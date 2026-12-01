"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Edit, Trash2, ExternalLink, Clock } from "lucide-react";

export default function AdminServicesPage() {
  const { showToast } = useToast();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/services?sort=order&limit=50");
      const json = await res.json();
      if (json.success) setServices(json.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const togglePublish = async (srv: any) => {
    const res = await fetch(`/api/admin/services/${srv._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !srv.isPublished }),
    });
    if ((await res.json()).success) {
      showToast("Service status updated");
      loadServices();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/services/${deleteTarget._id}`, { method: "DELETE" });
      if ((await res.json()).success) {
        showToast("Service deleted");
        loadServices();
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Services CMS</h1>
          <p className="text-xs text-[#8B96A5]">
            Manage service categories, starting prices, FAQs, and public visibility.
          </p>
        </div>
        <Link
          href="/admin/services/create"
          className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading services...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((srv) => (
            <div
              key={srv._id}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-[#FF6B2C]">
                    #{srv.order} • {srv.category}
                  </span>
                  <button
                    onClick={() => togglePublish(srv)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      srv.isPublished
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-slate-500/15 text-slate-400 border-slate-500/30"
                    }`}
                  >
                    {srv.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>

                <h3 className="text-base font-bold text-[#F5F7FA]">{srv.title}</h3>
                <p className="text-xs text-[#8B96A5] line-clamp-2">{srv.shortDescription}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#242C38]">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B96A5]">Starting Price:</span>
                  <span className="font-bold text-[#FF6B2C]">
                    ₹{srv.startingPrice?.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#8B96A5] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Timeline:
                  </span>
                  <span className="text-[#F5F7FA]">{srv.deliveryTimeline}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#242C38]">
                <a
                  href={`/services/${srv.slug}`}
                  target="_blank"
                  className="text-xs text-[#8B96A5] hover:text-white flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Preview
                </a>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/services/${srv._id}/edit`}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => setDeleteTarget(srv)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
