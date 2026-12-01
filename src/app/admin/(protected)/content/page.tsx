"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/components/admin/ToastContext";
import { Save, Loader2, Eye } from "lucide-react";

export default function AdminContentCmsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"homepage" | "about" | "footer">("homepage");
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
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroHeadline: form.heroHeadline,
          heroSubhead: form.heroSubhead,
          heroPrimaryCtaLabel: form.heroPrimaryCtaLabel,
          heroPrimaryCtaHref: form.heroPrimaryCtaHref,
          heroSecondaryCtaLabel: form.heroSecondaryCtaLabel,
          heroSecondaryCtaHref: form.heroSecondaryCtaHref,
          finalCta: form.finalCta,
          aboutContent: form.aboutContent,
          footer: form.footer,
        }),
      });
      const json = await res.json();
      if (json.success) showToast("Website content published!");
      else showToast(json.error || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-xs text-[#8B96A5]">Loading CMS...</div>;

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Website Content CMS</h1>
          <p className="text-xs text-[#8B96A5]">
            Edit Homepage Hero, About Page narrative, CTAs, and Footer directly from MongoDB.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-[#FF6B2C]" /> View Site
          </a>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-[#242C38]">
        {[
          { id: "homepage", label: "Homepage Sections" },
          { id: "about", label: "About Page Narrative" },
          { id: "footer", label: "Footer Content" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold ${
              tab === t.id
                ? "bg-[#121720] text-[#FF6B2C] border border-b-0 border-[#242C38]"
                : "text-[#8B96A5]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        {tab === "homepage" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Hero Headline</label>
              <input
                value={form.heroHeadline || ""}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Hero Subtitle</label>
              <textarea
                rows={3}
                value={form.heroSubhead || ""}
                onChange={(e) => setForm({ ...form, heroSubhead: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Primary CTA Label</label>
                <input
                  value={form.heroPrimaryCtaLabel || ""}
                  onChange={(e) => setForm({ ...form, heroPrimaryCtaLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Primary CTA Destination</label>
                <input
                  value={form.heroPrimaryCtaHref || ""}
                  onChange={(e) => setForm({ ...form, heroPrimaryCtaHref: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Secondary CTA Label</label>
                <input
                  value={form.heroSecondaryCtaLabel || ""}
                  onChange={(e) => setForm({ ...form, heroSecondaryCtaLabel: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Secondary CTA Destination</label>
                <input
                  value={form.heroSecondaryCtaHref || ""}
                  onChange={(e) => setForm({ ...form, heroSecondaryCtaHref: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#242C38] space-y-3">
              <div className="text-xs font-bold text-[#FF6B2C]">Final CTA Banner</div>
              <input
                value={form.finalCta?.title || ""}
                onChange={(e) =>
                  setForm({ ...form, finalCta: { ...(form.finalCta || {}), title: e.target.value } })
                }
                placeholder="Final CTA Title"
                className={inputCls}
              />
              <textarea
                rows={2}
                value={form.finalCta?.subtitle || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    finalCta: { ...(form.finalCta || {}), subtitle: e.target.value },
                  })
                }
                placeholder="Final CTA Subtitle"
                className={inputCls}
              />
            </div>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-4">
            {(["intro", "mission", "vision", "journey", "culture"] as const).map((field) => (
              <div key={field}>
                <label className="block text-xs font-semibold capitalize mb-1">
                  {field} Statement
                </label>
                <textarea
                  rows={3}
                  value={form.aboutContent?.[field] || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      aboutContent: { ...(form.aboutContent || {}), [field]: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        )}

        {tab === "footer" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Footer Brand Summary</label>
              <textarea
                rows={3}
                value={form.footer?.tagline || ""}
                onChange={(e) =>
                  setForm({ ...form, footer: { ...(form.footer || {}), tagline: e.target.value } })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Copyright Notice</label>
              <input
                value={form.footer?.copyrightText || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    footer: { ...(form.footer || {}), copyrightText: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
