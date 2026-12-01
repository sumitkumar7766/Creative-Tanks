"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Edit, Trash2, CheckCircle2, Star, Sliders } from "lucide-react";

export default function AdminPackagesPage() {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletePkg, setDeletePkg] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const [newRow, setNewRow] = useState({
    name: "",
    type: "boolean",
    starterValue: "not_included",
    professionalValue: "included",
    businessValue: "included",
    enterpriseValue: "included",
    order: 12,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, compRes] = await Promise.all([
        fetch("/api/admin/packages?sort=order&limit=50"),
        fetch("/api/admin/comparison-features?sort=order&limit=100"),
      ]);
      const pkgJson = await pkgRes.json();
      const compJson = await compRes.json();
      if (pkgJson.success) setPackages(pkgJson.data || []);
      if (compJson.success) setFeatures(compJson.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const confirmDeletePkg = async () => {
    if (!deletePkg) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/packages/${deletePkg._id}`, { method: "DELETE" });
      if ((await res.json()).success) {
        showToast("Package deleted");
        loadAll();
      }
    } finally {
      setDeleting(false);
      setDeletePkg(null);
    }
  };

  const handleAddComparisonRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRow.name.trim()) return;
    const res = await fetch("/api/admin/comparison-features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRow),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Comparison feature added");
      setNewRow({
        name: "",
        type: "boolean",
        starterValue: "not_included",
        professionalValue: "included",
        businessValue: "included",
        enterpriseValue: "included",
        order: features.length + 1,
      });
      loadAll();
    } else showToast(json.error || "Failed", "error");
  };

  const handleUpdateComparisonCell = async (rowId: string, field: string, value: string) => {
    const res = await fetch(`/api/admin/comparison-features/${rowId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if ((await res.json()).success) {
      showToast("Comparison matrix updated");
      loadAll();
    }
  };

  const handleDeleteComparisonRow = async (rowId: string) => {
    const res = await fetch(`/api/admin/comparison-features/${rowId}`, { method: "DELETE" });
    if ((await res.json()).success) {
      showToast("Row removed");
      loadAll();
    }
  };

  const inputCls =
    "px-2.5 py-1.5 rounded-lg bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">
            Pricing & Packages Manager
          </h1>
          <p className="text-xs text-[#8B96A5]">
            Controls every package price and comparison row displayed on the public website.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/pricing-rules"
            className="px-4 py-2.5 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C] text-xs font-semibold text-[#F5F7FA] flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5 text-[#FF6B2C]" />
            <span>Pricing Rules Engine</span>
          </Link>
          <Link
            href="/admin/packages/create"
            className="px-4 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Package</span>
          </Link>
        </div>
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="p-10 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
          Loading packages...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className={`p-5 rounded-2xl bg-[#121720] border flex flex-col justify-between space-y-4 ${
                pkg.isFeatured ? "border-[#FF6B2C]" : "border-[#242C38]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase font-bold text-[#FF6B2C]">
                    {pkg.packageType} • {pkg.serviceCategory}
                  </span>
                  {pkg.isFeatured && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FF6B2C]/20 text-[#FF6B2C] text-[10px] font-bold flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-current" /> Featured
                    </span>
                  )}
                </div>

                <h3 className="text-base font-black text-[#F5F7FA]">{pkg.name}</h3>
                <div className="text-2xl font-black text-[#FF6B2C]">
                  {pkg.priceDisplay || `₹${pkg.price?.toLocaleString("en-IN")}`}
                </div>
                <p className="text-xs text-[#8B96A5] line-clamp-2">{pkg.description}</p>

                <div className="space-y-1.5 pt-2 border-t border-[#242C38]">
                  {(pkg.features || []).slice(0, 4).map((f: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] text-[#F5F7FA]">
                      <CheckCircle2 className="w-3 h-3 text-[#FF6B2C] shrink-0" />
                      <span className="truncate">{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#242C38]">
                <span className="text-[11px] text-[#8B96A5]">{pkg.deliveryTime}</span>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/admin/packages/${pkg._id}/edit`}
                    className="p-1.5 rounded-lg hover:bg-white/5 text-[#FF6B2C]"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => setDeletePkg(pkg)}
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

      {/* Package Comparison Table Manager */}
      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#F5F7FA]">Comparison Matrix Editor</h2>
          <p className="text-xs text-[#8B96A5]">
            Edit rows directly to update the feature comparison table on `/pricing`. Values:
            `included`, `not_included`, `optional`, or custom text.
          </p>
        </div>

        <form onSubmit={handleAddComparisonRow} className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          <input
            value={newRow.name}
            onChange={(e) => setNewRow({ ...newRow, name: e.target.value })}
            placeholder="New feature row name..."
            className={`${inputCls} col-span-2`}
          />
          <input
            value={newRow.starterValue}
            onChange={(e) => setNewRow({ ...newRow, starterValue: e.target.value })}
            placeholder="Starter"
            className={inputCls}
          />
          <input
            value={newRow.professionalValue}
            onChange={(e) => setNewRow({ ...newRow, professionalValue: e.target.value })}
            placeholder="Professional"
            className={inputCls}
          />
          <input
            value={newRow.businessValue}
            onChange={(e) => setNewRow({ ...newRow, businessValue: e.target.value })}
            placeholder="Business"
            className={inputCls}
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-[#FF6B2C] text-white text-xs font-bold"
          >
            + Add Row
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#242C38] text-[#8B96A5]">
                <th className="py-2.5 pr-3">Feature</th>
                <th className="py-2.5 px-2">Starter</th>
                <th className="py-2.5 px-2">Professional</th>
                <th className="py-2.5 px-2">Business</th>
                <th className="py-2.5 px-2">Enterprise</th>
                <th className="py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#242C38]">
              {features.map((row) => (
                <tr key={row._id}>
                  <td className="py-2 pr-3 font-medium text-[#F5F7FA]">{row.name}</td>
                  {(["starterValue", "professionalValue", "businessValue", "enterpriseValue"] as const).map(
                    (field) => (
                      <td key={field} className="py-2 px-1.5">
                        <input
                          defaultValue={row[field]}
                          onBlur={(e) => {
                            if (e.target.value !== row[field]) {
                              handleUpdateComparisonCell(row._id, field, e.target.value);
                            }
                          }}
                          className={`${inputCls} w-28`}
                        />
                      </td>
                    )
                  )}
                  <td className="py-2 text-right">
                    <button
                      onClick={() => handleDeleteComparisonRow(row._id)}
                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deletePkg)}
        title="Delete Package?"
        description={`Delete "${deletePkg?.name}"?`}
        loading={deleting}
        onConfirm={confirmDeletePkg}
        onCancel={() => setDeletePkg(null)}
      />
    </div>
  );
}
