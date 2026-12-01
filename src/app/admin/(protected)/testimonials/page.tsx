"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Star, CheckCircle2, XCircle, Trash2, X } from "lucide-react";

export default function AdminTestimonialsPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [form, setForm] = useState({
    clientName: "",
    designation: "",
    organization: "",
    testimonial: "",
    rating: 5,
    projectReference: "",
    status: "approved",
    isApproved: true,
    isPublished: true,
    isFeatured: false,
  });

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/testimonials?limit=50");
      const json = await res.json();
      if (json.success) setItems(json.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Testimonial saved!");
      setModalOpen(false);
      setForm({
        clientName: "",
        designation: "",
        organization: "",
        testimonial: "",
        rating: 5,
        projectReference: "",
        status: "approved",
        isApproved: true,
        isPublished: true,
        isFeatured: false,
      });
      loadItems();
    } else showToast(json.error || "Failed", "error");
  };

  const handlePatch = async (id: string, patch: Record<string, any>) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if ((await res.json()).success) {
      showToast("Testimonial updated");
      loadItems();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/testimonials/${deleteTarget._id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      showToast("Testimonial deleted");
      loadItems();
    }
    setDeleteTarget(null);
  };

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Testimonials Manager</h1>
          <p className="text-xs text-[#8B96A5]">
            Only Approved and Published testimonials are displayed on the public website.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading testimonials...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item._id}
              className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(item.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      item.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : item.status === "rejected"
                        ? "bg-red-500/15 text-red-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {item.status || "approved"}
                  </span>
                </div>

                <p className="text-xs text-[#F5F7FA] italic leading-relaxed">
                  &ldquo;{item.testimonial}&rdquo;
                </p>

                <div>
                  <div className="text-xs font-bold text-[#F5F7FA]">{item.clientName}</div>
                  <div className="text-[11px] text-[#8B96A5]">
                    {item.designation}, {item.organization}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#242C38] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      handlePatch(item._id, { status: "approved", isApproved: true, isPublished: true })
                    }
                    className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    title="Approve & Publish"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      handlePatch(item._id, { status: "rejected", isApproved: false, isPublished: false })
                    }
                    className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                    title="Reject / Unpublish"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => setDeleteTarget(item)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA]">Add Client Testimonial</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Client Name *"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Designation *"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Organization *"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Project Reference (e.g. Gaonly)"
                value={form.projectReference}
                onChange={(e) => setForm({ ...form, projectReference: e.target.value })}
                className={inputCls}
              />
            </div>
            <textarea
              required
              rows={4}
              placeholder="Client review text *"
              value={form.testimonial}
              onChange={(e) => setForm({ ...form, testimonial: e.target.value })}
              className={inputCls}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
                Save Testimonial
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Testimonial?"
        description={`Remove testimonial by "${deleteTarget?.clientName}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
