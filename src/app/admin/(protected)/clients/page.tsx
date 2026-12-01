"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Search, Briefcase, Trash2, ArrowUpRight, X } from "lucide-react";

export default function AdminClientsPage() {
  const { showToast } = useToast();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const [form, setForm] = useState({
    name: "",
    company: "",
    clientType: "startup",
    email: "",
    phone: "",
    website: "",
    status: "active",
    notes: "",
  });

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status: statusFilter, limit: "50" });
      const res = await fetch(`/api/admin/clients?${qs}`);
      const json = await res.json();
      if (json.success) setClients(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadClients, 200);
    return () => clearTimeout(t);
  }, [loadClients]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Client created!");
      setModalOpen(false);
      setForm({
        name: "",
        company: "",
        clientType: "startup",
        email: "",
        phone: "",
        website: "",
        status: "active",
        notes: "",
      });
      loadClients();
    } else showToast(json.error || "Failed", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/clients/${deleteTarget._id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      showToast("Client deleted");
      loadClients();
    }
    setDeleteTarget(null);
  };

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Client Directory CRM</h1>
          <p className="text-xs text-[#8B96A5]">
            Manage active clients, linked projects, conversion history, and communication logs.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client name, company, email..."
            className={`${inputCls} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputCls} sm:w-44`}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#8B96A5]">Loading clients...</div>
        ) : clients.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#8B96A5]">No clients found.</div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                <th className="p-3.5">Client & Company</th>
                <th className="p-3.5">Contact</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Linked Projects / Enquiries</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {clients.map((c) => (
                <tr key={c._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <Link
                      href={`/admin/clients/${c._id}`}
                      className="font-bold text-[#F5F7FA] hover:text-[#FF6B2C]"
                    >
                      {c.name}
                    </Link>
                    <div className="text-[11px] text-[#8B96A5]">{c.company}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="text-[#F5F7FA]">{c.email}</div>
                    <div className="text-[11px] text-[#8B96A5]">{c.phone || "—"}</div>
                  </td>
                  <td className="p-3.5 capitalize text-[#FF9B45]">{c.clientType}</td>
                  <td className="p-3.5 font-mono text-[#8B96A5]">
                    {(c.linkedProjects || []).length} proj • {(c.linkedEnquiries || []).length} enq
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/15 text-emerald-400">
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/clients/${c._id}`}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold text-[11px] flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(c)}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#FF6B2C]" /> Create New Client
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Client Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Company / Organization *"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={inputCls}
              />
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
              <input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
              <select
                value={form.clientType}
                onChange={(e) => setForm({ ...form, clientType: e.target.value })}
                className={inputCls}
              >
                <option value="individual">Individual</option>
                <option value="startup">Startup</option>
                <option value="business">Business</option>
                <option value="organization">Organization</option>
                <option value="institution">Institution</option>
                <option value="other">Other</option>
              </select>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputCls}
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Internal notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
                Create Client
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Client?"
        description={`Delete "${deleteTarget?.name}" from CRM?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
