"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Search, History, Lock } from "lucide-react";

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "25",
        search,
        entityType,
      });
      const res = await fetch(`/api/admin/activity-logs?${qs}`);
      const json = await res.json();
      if (json.success) {
        setLogs(json.data || []);
        setPagination(json.pagination || { total: 0, totalPages: 1 });
      } else {
        setErrorMsg(json.error || "Forbidden");
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, entityType]);

  useEffect(() => {
    const t = setTimeout(loadLogs, 200);
    return () => clearTimeout(t);
  }, [loadLogs]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Immutable Activity Logs</h1>
          <p className="text-xs text-[#8B96A5]">
            Audit trail of administrative logins, CMS publishing, pricing edits, and CRM transitions.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#121720] border border-[#242C38] text-[11px] text-[#8B96A5]">
          <Lock className="w-3.5 h-3.5 text-[#FF6B2C]" />
          Read-Only Audit Trail
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search action, admin email, details..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>
        <select
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
        >
          <option value="all">All Entities</option>
          <option value="auth">Authentication</option>
          <option value="project">Projects</option>
          <option value="achievement">Achievements</option>
          <option value="service">Services</option>
          <option value="package">Packages</option>
          <option value="pricing_rule">Pricing Rules</option>
          <option value="enquiry">Enquiries</option>
          <option value="client">Clients</option>
          <option value="media">Media</option>
          <option value="settings">Settings</option>
          <option value="user">Users</option>
        </select>
      </div>

      {errorMsg ? (
        <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {errorMsg}
        </div>
      ) : loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading audit logs...
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Admin User</th>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Entity</th>
                <th className="p-3.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5 font-mono text-[11px] text-[#8B96A5] whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="p-3.5">
                    <div className="font-semibold text-[#F5F7FA]">{log.userEmail}</div>
                    {log.userRole && (
                      <div className="text-[10px] text-[#8B96A5] capitalize">
                        {log.userRole.replace(/_/g, " ")}
                      </div>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-[#FF6B2C]/15 text-[#FF6B2C] font-mono text-[10px] font-bold">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3.5 capitalize text-[#8B96A5]">{log.entityType}</td>
                  <td className="p-3.5 text-[#F5F7FA]">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#8B96A5]">
        <span>
          Page {page} of {pagination.totalPages} ({pagination.total} logs)
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] disabled:opacity-40"
          >
            Prev
          </button>
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
