"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { Plus, Trash2, Calculator, Save, Sliders } from "lucide-react";

export default function AdminPricingRulesPage() {
  const { showToast } = useToast();
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const [newRule, setNewRule] = useState({
    featureKey: "",
    name: "",
    description: "",
    ruleType: "feature",
    chargeType: "fixed",
    serviceCategory: "all",
    basePrice: 999,
    deliveryDaysAdd: 1,
    isActive: true,
  });

  // Live Pricing Simulator State
  const [sim, setSim] = useState({
    serviceCategory: "website",
    selectedPackage: "starter",
    selectedFeatures: ["admin-panel"],
    integrations: ["whatsapp_api"],
    timeline: "1-month",
  });
  const [simResult, setSimResult] = useState<any>(null);

  const loadRules = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/pricing-rules?limit=100");
      const json = await res.json();
      if (json.success) setRules(json.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  const runPreviewSimulation = useCallback(async () => {
    try {
      const res = await fetch("/api/pricing/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sim),
      });
      const json = await res.json();
      if (json.success) setSimResult(json.data);
    } catch {
      // ignore
    }
  }, [sim]);

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  useEffect(() => {
    runPreviewSimulation();
  }, [runPreviewSimulation, rules]);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.featureKey || !newRule.name) return;
    const res = await fetch("/api/admin/pricing-rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRule),
    });
    const json = await res.json();
    if (json.success) {
      showToast("Pricing rule added!");
      setNewRule({
        featureKey: "",
        name: "",
        description: "",
        ruleType: "feature",
        chargeType: "fixed",
        serviceCategory: "all",
        basePrice: 999,
        deliveryDaysAdd: 1,
        isActive: true,
      });
      loadRules();
    } else showToast(json.error || "Failed to add rule", "error");
  };

  const handleUpdateRule = async (id: string, patch: Record<string, any>) => {
    const res = await fetch(`/api/admin/pricing-rules/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if ((await res.json()).success) {
      showToast("Pricing rule saved & synced to calculator");
      loadRules();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/pricing-rules/${deleteTarget._id}`, { method: "DELETE" });
    if ((await res.json()).success) {
      showToast("Pricing rule removed");
      loadRules();
    }
    setDeleteTarget(null);
  };

  const inputCls =
    "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">
          Dynamic Pricing Rules & Simulator
        </h1>
        <p className="text-xs text-[#8B96A5]">
          All feature charges, integrations, discounts, urgent multipliers, and floor prices are
          enforced server-side.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Rules Table & New Rule Form */}
        <div className="lg:col-span-8 space-y-5">
          <form
            onSubmit={handleCreateRule}
            className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4"
          >
            <div className="text-xs font-bold text-[#FF6B2C] uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Pricing Rule
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                value={newRule.featureKey}
                onChange={(e) => setNewRule({ ...newRule, featureKey: e.target.value })}
                placeholder="Key (e.g. extra-page)"
                className={inputCls}
                required
              />
              <input
                value={newRule.name}
                onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                placeholder="Display Name"
                className={inputCls}
                required
              />
              <select
                value={newRule.ruleType}
                onChange={(e) => setNewRule({ ...newRule, ruleType: e.target.value })}
                className={inputCls}
              >
                <option value="feature">Feature Add-on</option>
                <option value="integration">Integration Charge</option>
                <option value="page">Additional Page</option>
                <option value="revision">Additional Revision</option>
                <option value="urgent_delivery">Urgent Multiplier</option>
                <option value="discount">Discount (%)</option>
                <option value="tax">Tax (%)</option>
                <option value="min_price">Minimum Price Floor</option>
              </select>
              <input
                type="number"
                step="0.01"
                value={newRule.basePrice}
                onChange={(e) => setNewRule({ ...newRule, basePrice: Number(e.target.value) })}
                placeholder="Price / Value"
                className={inputCls}
              />
              <input
                type="number"
                value={newRule.deliveryDaysAdd}
                onChange={(e) => setNewRule({ ...newRule, deliveryDaysAdd: Number(e.target.value) })}
                placeholder="Extra Days"
                className={inputCls}
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold"
              >
                Save Rule
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-[#121720] border border-[#242C38] overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-xs text-[#8B96A5]">Loading rules...</div>
            ) : (
              <table className="w-full min-w-[680px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#242C38] bg-[#0D1016] text-[#8B96A5]">
                    <th className="p-3">Rule / Key</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Amount / Factor</th>
                    <th className="p-3">+Days</th>
                    <th className="p-3">Active</th>
                    <th className="p-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242C38]">
                  {rules.map((r) => (
                    <tr key={r._id} className="hover:bg-white/[0.02]">
                      <td className="p-3">
                        <div className="font-bold text-[#F5F7FA]">{r.name}</div>
                        <div className="text-[10px] font-mono text-[#8B96A5]">{r.featureKey}</div>
                      </td>
                      <td className="p-3 capitalize text-[#FF9B45]">{r.ruleType.replace(/_/g, " ")}</td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          defaultValue={r.basePrice}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val !== r.basePrice) handleUpdateRule(r._id, { basePrice: val });
                          }}
                          className="w-24 px-2 py-1 rounded-lg bg-[#08090D] border border-[#242C38] text-xs font-mono text-[#F5F7FA]"
                        />
                      </td>
                      <td className="p-3 font-mono text-[#8B96A5]">+{r.deliveryDaysAdd || 0}d</td>
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={r.isActive}
                          onChange={() => handleUpdateRule(r._id, { isActive: !r.isActive })}
                          className="accent-[#FF6B2C]"
                        />
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setDeleteTarget(r)}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Live Pricing Preview Simulator */}
        <div className="lg:col-span-4 rounded-2xl bg-[#121720] border border-[#FF6B2C]/40 p-5 space-y-4 sticky top-20">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5F7FA]">
            <Calculator className="w-4 h-4 text-[#FF6B2C]" />
            <span>Server Price Preview Mode</span>
          </div>
          <p className="text-[11px] text-[#8B96A5]">
            Test how the public Requirement Builder evaluates live database rules.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] text-[#8B96A5] mb-1">Service</label>
              <select
                value={sim.serviceCategory}
                onChange={(e) => setSim({ ...sim, serviceCategory: e.target.value })}
                className={inputCls}
              >
                <option value="website">Website Development</option>
                <option value="mobile">Mobile App</option>
                <option value="ai">AI & ML</option>
                <option value="saas">SaaS</option>
                <option value="ecommerce">E-commerce</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#8B96A5] mb-1">Package Tier</label>
              <select
                value={sim.selectedPackage}
                onChange={(e) => setSim({ ...sim, selectedPackage: e.target.value })}
                className={inputCls}
              >
                <option value="starter">Starter</option>
                <option value="professional">Professional</option>
                <option value="business">Business</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#8B96A5] mb-1">Timeline</label>
              <select
                value={sim.timeline}
                onChange={(e) => setSim({ ...sim, timeline: e.target.value })}
                className={inputCls}
              >
                <option value="urgent">Urgent (Multiplier)</option>
                <option value="1-month">Standard (1 Month)</option>
                <option value="flexible">Flexible (-5%)</option>
              </select>
            </div>
          </div>

          {simResult && (
            <div className="p-4 rounded-xl bg-[#08090D] border border-[#242C38] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#8B96A5]">Base Price:</span>
                <span>₹{simResult.basePrice?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B96A5]">Features Add-on:</span>
                <span>+₹{simResult.featuresTotal?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B96A5]">Integrations:</span>
                <span>+₹{simResult.integrationsTotal?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B96A5]">Discount / Tax:</span>
                <span>
                  -₹{simResult.discount || 0} / +₹{simResult.tax || 0}
                </span>
              </div>
              <div className="pt-2 border-t border-[#242C38] flex justify-between items-center">
                <span className="font-bold text-[#F5F7FA]">Server Total:</span>
                <span className="text-lg font-black text-[#FF6B2C]">
                  ₹{simResult.estimatedPrice?.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="text-[11px] text-[#8B96A5]">
                Estimated Delivery: ~{simResult.estimatedDays} days
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Pricing Rule?"
        description={`Remove rule "${deleteTarget?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
