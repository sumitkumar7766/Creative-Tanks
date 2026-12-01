"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Edit,
  Trash2,
  ExternalLink,
  Copy,
  Star,
  Eye,
  Archive,
  CheckSquare,
} from "lucide-react";

export default function AdminProjectsPage() {
  const { showToast } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [publishFilter, setPublishFilter] = useState("all");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ ids: string[]; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        search,
        status: statusFilter,
        category: categoryFilter,
        publishStatus: publishFilter,
        sort,
      });
      const res = await fetch(`/api/admin/projects?${qs}`);
      const json = await res.json();
      if (json.success) {
        setProjects(json.data || []);
        setPagination(json.pagination || { total: 0, totalPages: 1 });
      }
    } catch {
      showToast("Failed to load projects", "error");
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, categoryFilter, publishFilter, sort, showToast]);

  useEffect(() => {
    const t = setTimeout(loadProjects, 200);
    return () => clearTimeout(t);
  }, [loadProjects]);

  const toggleSelectAll = () => {
    if (selectedIds.length === projects.length) setSelectedIds([]);
    else setSelectedIds(projects.map((p) => p._id));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkAction = async (action: "publish" | "unpublish" | "archive" | "delete") => {
    if (selectedIds.length === 0) return;
    if (action === "delete") {
      setDeleteTarget({
        ids: selectedIds,
        label: `${selectedIds.length} selected project(s)`,
      });
      return;
    }
    const res = await fetch("/api/admin/projects/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ids: selectedIds }),
    });
    const json = await res.json();
    if (json.success) {
      showToast(`Bulk ${action} completed (${json.count} projects)`);
      setSelectedIds([]);
      loadProjects();
    } else {
      showToast(json.error || "Bulk action failed", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.ids.length === 1) {
        const res = await fetch(`/api/admin/projects/${deleteTarget.ids[0]}`, {
          method: "DELETE",
        });
        const json = await res.json();
        if (json.success) {
          showToast("Project deleted");
          loadProjects();
        } else showToast(json.error || "Delete failed", "error");
      } else {
        const res = await fetch("/api/admin/projects/bulk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "delete", ids: deleteTarget.ids }),
        });
        const json = await res.json();
        if (json.success) {
          showToast(`Deleted ${json.count} projects`);
          setSelectedIds([]);
          loadProjects();
        } else showToast(json.error || "Bulk delete failed", "error");
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleToggleField = async (proj: any, field: "featured" | "publishStatus") => {
    const body =
      field === "featured"
        ? { featured: !proj.featured }
        : { publishStatus: proj.publishStatus === "published" ? "draft" : "published" };
    const res = await fetch(`/api/admin/projects/${proj._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Project updated");
      loadProjects();
    } else showToast(json.error || "Update failed", "error");
  };

  const handleDuplicate = async (proj: any) => {
    const { _id, createdAt, updatedAt, ...rest } = proj;
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...rest,
        title: `${proj.title} (Copy)`,
        slug: `${proj.slug}-copy-${Date.now().toString().slice(-4)}`,
        publishStatus: "draft",
      }),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Project duplicated as draft");
      loadProjects();
    } else showToast(json.error || "Duplicate failed", "error");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Projects CMS</h1>
          <p className="text-xs text-[#8B96A5]">
            Manage portfolio projects, live products, hackathon builds, and case studies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#121720] border border-[#242C38] p-1">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg ${
                viewMode === "table" ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5]"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg ${
                viewMode === "grid" ? "bg-[#FF6B2C] text-white" : "text-[#8B96A5]"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/admin/projects/create"
            className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </Link>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, client, industry..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
        >
          <option value="all">All Statuses</option>
          <option value="live">Live</option>
          <option value="delivered">Delivered</option>
          <option value="in_development">In Development</option>
          <option value="prototype">Prototype</option>
          <option value="maintenance">Maintenance</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
        >
          <option value="all">All Categories</option>
          <option value="client">Client</option>
          <option value="product">Own Product</option>
          <option value="real_world">Real World</option>
          <option value="innovation">Innovation</option>
          <option value="hackathon">Hackathon</option>
        </select>

        <select
          value={publishFilter}
          onChange={(e) => {
            setPublishFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
        >
          <option value="all">Publish: All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
        >
          <option value="order">Sort: Display Order</option>
          <option value="latest">Sort: Latest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="name">Sort: Name</option>
          <option value="updated">Sort: Recently Updated</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="px-4 py-3 rounded-xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-[#F5F7FA]">
            <CheckSquare className="w-3.5 h-3.5 inline mr-1.5 text-[#FF6B2C]" />
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleBulkAction("publish")}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
            >
              Publish
            </button>
            <button
              onClick={() => handleBulkAction("unpublish")}
              className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] text-[#F5F7FA]"
            >
              Unpublish
            </button>
            <button
              onClick={() => handleBulkAction("archive")}
              className="px-3 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] text-amber-400"
            >
              Archive
            </button>
            <button
              onClick={() => handleBulkAction("delete")}
              className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* List / Grid Content */}
      {loading ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          No projects match the current filters.
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] text-[#8B96A5] bg-[#0D1016]">
                <th className="p-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === projects.length && projects.length > 0}
                    onChange={toggleSelectAll}
                    className="accent-[#FF6B2C]"
                  />
                </th>
                <th className="p-3.5 font-semibold">Project</th>
                <th className="p-3.5 font-semibold">Category / Industry</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold">Visibility</th>
                <th className="p-3.5 font-semibold">Publish</th>
                <th className="p-3.5 font-semibold text-center">Featured</th>
                <th className="p-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {projects.map((p) => (
                <tr key={p._id} className="hover:bg-white/[0.02]">
                  <td className="p-3.5">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p._id)}
                      onChange={() => toggleSelect(p._id)}
                      className="accent-[#FF6B2C]"
                    />
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.coverImage}
                        alt={p.title}
                        className="w-12 h-9 rounded-lg object-cover border border-[#242C38] shrink-0"
                      />
                      <div>
                        <Link
                          href={`/admin/projects/${p._id}`}
                          className="font-bold text-[#F5F7FA] hover:text-[#FF6B2C]"
                        >
                          {p.title}
                        </Link>
                        <div className="text-[11px] text-[#8B96A5] font-mono">
                          /{p.slug} •{" "}
                          <Link href={`/admin/projects/${p._id}`} className="text-[#FF6B2C] hover:underline">
                            Control Room
                          </Link>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="capitalize font-medium text-[#F5F7FA]">{p.category}</div>
                    <div className="text-[11px] text-[#8B96A5]">{p.industry}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/5 border border-[#242C38]">
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3.5 capitalize text-[#8B96A5]">{p.visibility}</td>
                  <td className="p-3.5">
                    <button
                      onClick={() => handleToggleField(p, "publishStatus")}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        p.publishStatus === "published"
                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      }`}
                    >
                      {p.publishStatus || "published"}
                    </button>
                  </td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => handleToggleField(p, "featured")}
                      className={`p-1.5 rounded-lg ${
                        p.featured ? "text-amber-400 bg-amber-500/10" : "text-[#8B96A5]"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${p.featured ? "fill-current" : ""}`} />
                    </button>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={`/projects/${p.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg hover:bg-white/5 text-[#8B96A5] hover:text-white"
                        title="Preview Public"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => handleDuplicate(p)}
                        className="p-1.5 rounded-lg hover:bg-white/5 text-[#8B96A5] hover:text-white"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/admin/projects/${p._id}/edit`}
                        className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                        title="Edit"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() =>
                          setDeleteTarget({ ids: [p._id], label: p.title })
                        }
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"
                        title="Delete"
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[16/10] bg-black/40 relative">
                <img src={p.coverImage} alt={p.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-black/75 text-white border border-white/15">
                  {p.status}
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <div className="text-[10px] font-mono text-[#FF6B2C] uppercase">{p.industry}</div>
                  <h3 className="text-sm font-bold text-[#F5F7FA]">{p.title}</h3>
                  <p className="text-xs text-[#8B96A5] line-clamp-2 mt-1">{p.shortOverview}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#242C38]">
                  <Link
                    href={`/admin/projects/${p._id}/edit`}
                    className="text-xs font-bold text-[#FF6B2C] hover:underline"
                  >
                    Edit Case Study →
                  </Link>
                  <button
                    onClick={() => setDeleteTarget({ ids: [p._id], label: p.title })}
                    className="text-red-400 p-1.5 rounded-lg hover:bg-red-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8B96A5]">
        <div>
          Showing page {page} of {pagination.totalPages} ({pagination.total} total)
        </div>
        <div className="flex items-center gap-2">
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-[#121720] border border-[#242C38] text-[#F5F7FA]"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project(s)?"
        description={`Are you sure you want to permanently delete ${deleteTarget?.label}? This cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
