"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ALL_PERMISSIONS } from "@/lib/permissions";
import { useToast } from "@/components/admin/ToastContext";
import { ShieldCheck } from "lucide-react";

export default function AdminRolesPage() {
  const { showToast } = useToast();
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/roles");
      const json = await res.json();
      if (json.success) setRoles(json.data || []);
      else setErrorMsg(json.error || "Forbidden");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const togglePermission = async (role: any, perm: string) => {
    if (role.slug === "super_admin") {
      showToast("Super Admin always retains all permissions", "info");
      return;
    }
    const current: string[] = role.permissions || [];
    const next = current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm];
    const res = await fetch(`/api/admin/roles/${role._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permissions: next }),
    });
    if ((await res.json()).success) {
      showToast(`Updated ${role.name} permissions`);
      loadRoles();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">
          Roles & Permission Matrix
        </h1>
        <p className="text-xs text-[#8B96A5]">
          Granular server-enforced RBAC matrix across all administrative operations.
        </p>
      </div>

      {errorMsg ? (
        <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {errorMsg}
        </div>
      ) : loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading permission matrix...
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                <th className="p-3.5">Role</th>
                {ALL_PERMISSIONS.map((perm) => (
                  <th key={perm} className="p-3 text-center capitalize text-[11px]">
                    {perm.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {roles.map((r) => (
                <tr key={r._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <div className="font-bold text-[#F5F7FA] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B2C]" />
                      <span>{r.name}</span>
                    </div>
                    <div className="text-[11px] text-[#8B96A5] max-w-xs">{r.description}</div>
                  </td>
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked = r.permissions?.includes(perm);
                    return (
                      <td key={perm} className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(checked)}
                          onChange={() => togglePermission(r, perm)}
                          className="accent-[#FF6B2C] cursor-pointer"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
