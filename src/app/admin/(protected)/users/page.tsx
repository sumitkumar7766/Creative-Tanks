"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Trash2, ShieldCheck, X, UserPlus } from "lucide-react";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "content_manager",
    phone: "",
    isActive: true,
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/users");
      const json = await res.json();
      if (json.success) setUsers(json.data || []);
      else setErrorMsg(json.error || "Access denied");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Admin user created!");
      setModalOpen(false);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "content_manager",
        phone: "",
        isActive: true,
      });
      loadUsers();
    } else {
      showToast(json.error || "Failed to create user", "error");
    }
  };

  const handleUpdate = async (id: string, patch: Record<string, any>) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (json.success) {
      showToast("User permissions updated");
      loadUsers();
    } else showToast(json.error || "Update failed", "error");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/users/${deleteTarget._id}`, { method: "DELETE" });
    const json = await res.json();
    if (json.success) {
      showToast("User removed");
      loadUsers();
    } else showToast(json.error || "Delete failed", "error");
    setDeleteTarget(null);
  };

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Admin Users</h1>
          <p className="text-xs text-[#8B96A5]">
            Super Admin access control — manage team accounts, roles, and active status.
          </p>
        </div>
        {!errorMsg && (
          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create Admin User</span>
          </button>
        )}
      </div>

      {errorMsg ? (
        <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {errorMsg}
        </div>
      ) : loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading users...
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                <th className="p-3.5">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Permissions</th>
                <th className="p-3.5">Last Login</th>
                <th className="p-3.5">Active</th>
                <th className="p-3.5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <div className="font-bold text-[#F5F7FA]">{u.name}</div>
                    <div className="text-[11px] text-[#8B96A5]">{u.email}</div>
                  </td>
                  <td className="p-3.5">
                    <select
                      value={u.role}
                      onChange={(e) => handleUpdate(u._id, { role: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg bg-[#08090D] border border-[#242C38] text-xs text-[#FF9B45] font-semibold"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="admin">Admin</option>
                      <option value="project_manager">Project Manager</option>
                      <option value="content_manager">Content Manager</option>
                      <option value="enquiry_manager">Enquiry Manager</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1">
                      {(u.permissions || []).slice(0, 4).map((p: string) => (
                        <span key={p} className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono">
                          {p}
                        </span>
                      ))}
                      {(u.permissions || []).length > 4 && (
                        <span className="text-[10px] text-[#8B96A5]">+{u.permissions.length - 4}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3.5 text-[#8B96A5]">
                    {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : "Never"}
                  </td>
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={u.isActive}
                      onChange={() => handleUpdate(u._id, { isActive: !u.isActive })}
                      className="accent-[#FF6B2C]"
                    />
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => setDeleteTarget(u)}
                      className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5F7FA] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#FF6B2C]" /> Invite Admin User
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              required
              type="password"
              minLength={8}
              placeholder="Initial Password (min 8 chars) *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className={inputCls}
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className={inputCls}
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="project_manager">Project Manager</option>
              <option value="content_manager">Content Manager</option>
              <option value="enquiry_manager">Enquiry Manager</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
                Create User
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Admin User?"
        description={`Remove "${deleteTarget?.email}" from Admin Control Center?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
