"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/components/admin/ToastContext";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { Save, Loader2, Image as ImageIcon, AlertTriangle, CheckCircle2 } from "lucide-react";

type SettingsTab =
  | "general"
  | "contact"
  | "social"
  | "branding"
  | "email"
  | "whatsapp"
  | "stats"
  | "maintenance";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<SettingsTab>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) setForm(json.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        brandName: form.brandName,
        tagline: form.tagline,
        logo: form.logo,
        favicon: form.favicon,
        siteUrl: form.siteUrl,
        email: form.email,
        phone: form.phone,
        address: form.address,
        whatsappNumber: form.whatsappNumber,
        whatsappDefaultTemplate: form.whatsappDefaultTemplate,
        instagramUrl: form.instagramUrl,
        linkedinUrl: form.linkedinUrl,
        githubUrl: form.githubUrl,
        branding: form.branding,
        emailConfig: form.emailConfig,
        stats: form.stats,
        maintenanceMode: form.maintenanceMode,
      };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setForm(json.data);
        showToast("Settings saved to MongoDB!");
      } else {
        showToast(json.error || "Failed to save settings", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs text-[#8B96A5]">Loading settings...</div>;
  }

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: "general", label: "General" },
    { id: "contact", label: "Contact" },
    { id: "social", label: "Social Links" },
    { id: "branding", label: "Branding" },
    { id: "email", label: "Email / SMTP" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "stats", label: "Verified Stats" },
    { id: "maintenance", label: "Maintenance Mode" },
  ];

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Website Settings</h1>
          <p className="text-xs text-[#8B96A5]">
            Central configuration for brand identity, channels, verified metrics, and maintenance state.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2 self-start sm:self-auto"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Settings</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#242C38]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap ${
              tab === t.id
                ? "bg-[#121720] text-[#FF6B2C] border border-b-0 border-[#242C38]"
                : "text-[#8B96A5] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        {tab === "general" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                value={form.brandName || ""}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tagline</label>
              <input
                value={form.tagline || ""}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Logo Path / URL</label>
              <div className="flex gap-2">
                <input
                  value={form.logo || ""}
                  onChange={(e) => setForm({ ...form, logo: e.target.value })}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => setMediaOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0 flex items-center gap-1"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Pick
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Website URL</label>
              <input
                value={form.siteUrl || ""}
                onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "contact" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Public Email</label>
              <input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Public Phone</label>
              <input
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Office / Hub Address</label>
              <input
                value={form.address || ""}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "social" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram URL</label>
              <input
                value={form.instagramUrl || ""}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">LinkedIn URL</label>
              <input
                value={form.linkedinUrl || ""}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">GitHub URL</label>
              <input
                value={form.githubUrl || ""}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "branding" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Primary Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.branding?.primaryColor || "#FF6B2C"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      branding: { ...(form.branding || {}), primaryColor: e.target.value },
                    })
                  }
                  className="h-10 w-14 rounded-lg bg-transparent border border-[#242C38]"
                />
                <input
                  value={form.branding?.primaryColor || "#FF6B2C"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      branding: { ...(form.branding || {}), primaryColor: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Secondary Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.branding?.accentColor || "#FF9B45"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      branding: { ...(form.branding || {}), accentColor: e.target.value },
                    })
                  }
                  className="h-10 w-14 rounded-lg bg-transparent border border-[#242C38]"
                />
                <input
                  value={form.branding?.accentColor || "#FF9B45"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      branding: { ...(form.branding || {}), accentColor: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}

        {tab === "email" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">SMTP Host</label>
              <input
                value={form.emailConfig?.smtpHost || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emailConfig: { ...(form.emailConfig || {}), smtpHost: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">SMTP Port</label>
              <input
                type="number"
                value={form.emailConfig?.smtpPort || 587}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emailConfig: { ...(form.emailConfig || {}), smtpPort: Number(e.target.value) },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">From Email</label>
              <input
                value={form.emailConfig?.fromEmail || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emailConfig: { ...(form.emailConfig || {}), fromEmail: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Notification Email</label>
              <input
                value={form.emailConfig?.notificationEmail || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emailConfig: { ...(form.emailConfig || {}), notificationEmail: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "whatsapp" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Business WhatsApp Number (Country code + digits, no +)
              </label>
              <input
                value={form.whatsappNumber || ""}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Default Greeting Template</label>
              <textarea
                rows={3}
                value={form.whatsappDefaultTemplate || ""}
                onChange={(e) => setForm({ ...form, whatsappDefaultTemplate: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "stats" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { key: "hackathonsWon", label: "Hackathons Won" },
                { key: "projectsDelivered", label: "Projects Delivered" },
                { key: "liveProducts", label: "Live Products" },
                { key: "clientsServed", label: "Clients Served" },
                { key: "technologiesCount", label: "Technologies" },
              ].map((s) => (
                <div key={s.key}>
                  <label className="block text-[11px] text-[#8B96A5] mb-1">{s.label}</label>
                  <input
                    value={form.stats?.[s.key] || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stats: { ...(form.stats || {}), [s.key]: e.target.value },
                      })
                    }
                    className={`${inputCls} font-bold`}
                  />
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-emerald-400 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form.stats?.verifiedByAdmin)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    stats: { ...(form.stats || {}), verifiedByAdmin: e.target.checked },
                  })
                }
                className="accent-[#FF6B2C]"
              />
              <span>Explicitly confirmed as verified statistics for public display</span>
            </label>
          </div>
        )}

        {tab === "maintenance" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {form.maintenanceMode?.enabled ? (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                <div>
                  <div className="text-xs font-bold text-[#F5F7FA]">
                    {form.maintenanceMode?.enabled
                      ? "Maintenance Mode is ACTIVE"
                      : "Website is Live to the Public"}
                  </div>
                  <div className="text-[11px] text-[#8B96A5]">
                    Only Super Admin can toggle Maintenance Mode. Admin Console always remains accessible.
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(form.maintenanceMode?.enabled)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maintenanceMode: {
                      ...(form.maintenanceMode || {}),
                      enabled: e.target.checked,
                    },
                  })
                }
                className="w-5 h-5 accent-[#FF6B2C] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Maintenance Screen Headline</label>
              <input
                value={form.maintenanceMode?.title || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maintenanceMode: { ...(form.maintenanceMode || {}), title: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Maintenance Message</label>
              <textarea
                rows={3}
                value={form.maintenanceMode?.message || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maintenanceMode: { ...(form.maintenanceMode || {}), message: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>

      <MediaPickerModal
        open={mediaOpen}
        folder="creative-tanks/general"
        onSelect={(url) => setForm((f: any) => ({ ...f, logo: url }))}
        onClose={() => setMediaOpen(false)}
      />
    </form>
  );
}
