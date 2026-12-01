"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/components/admin/ToastContext";
import MediaPickerModal from "@/components/admin/MediaPickerModal";
import { Save, Globe, Image as ImageIcon, Loader2 } from "lucide-react";

export default function AdminSeoManagerPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [seo, setSeo] = useState({
    metaTitle: "",
    metaDescription: "",
    keywordsText: "",
    ogImage: "",
    siteUrl: "",
  });

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setSeo({
            metaTitle: json.data.metaTitle || "",
            metaDescription: json.data.metaDescription || "",
            keywordsText: (json.data.metaKeywords || []).join(", "),
            ogImage: json.data.ogImage || "",
            siteUrl: json.data.siteUrl || "http://localhost:3000",
          });
        }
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
          metaTitle: seo.metaTitle,
          metaDescription: seo.metaDescription,
          metaKeywords: seo.keywordsText.split(",").map((k) => k.trim()).filter(Boolean),
          ogImage: seo.ogImage,
          siteUrl: seo.siteUrl,
        }),
      });
      if ((await res.json()).success) showToast("Global SEO settings saved!");
      else showToast("Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-12 text-center text-xs text-[#8B96A5]">Loading SEO Manager...</div>;

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Global SEO Manager</h1>
          <p className="text-xs text-[#8B96A5]">
            Configure global search metadata, character-checked snippets, and OpenGraph defaults.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>Save SEO Settings</span>
        </button>
      </div>

      {/* Live SERP Preview */}
      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B2C] flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" /> Search Result Preview
        </div>
        <div className="p-4 rounded-xl bg-[#08090D] border border-[#242C38] space-y-1">
          <div className="text-[11px] text-[#8B96A5]">{seo.siteUrl}</div>
          <div className="text-base font-bold text-blue-400">
            {seo.metaTitle || "Creative Tanks | Digital Agency"}
          </div>
          <div className="text-xs text-[#8B96A5] leading-relaxed">
            {seo.metaDescription || "Meta description preview..."}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-4">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <label className="font-semibold">Global Website Title</label>
            <span className={seo.metaTitle.length > 65 ? "text-amber-400" : "text-[#8B96A5]"}>
              {seo.metaTitle.length} / 60 chars
            </span>
          </div>
          <input
            value={seo.metaTitle}
            onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <label className="font-semibold">Global Meta Description</label>
            <span className={seo.metaDescription.length > 165 ? "text-amber-400" : "text-[#8B96A5]"}>
              {seo.metaDescription.length} / 160 chars
            </span>
          </div>
          <textarea
            rows={3}
            value={seo.metaDescription}
            onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Keywords (comma separated)</label>
          <input
            value={seo.keywordsText}
            onChange={(e) => setSeo({ ...seo, keywordsText: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Canonical Site URL</label>
            <input
              value={seo.siteUrl}
              onChange={(e) => setSeo({ ...seo, siteUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default OG Share Image</label>
            <div className="flex gap-2">
              <input
                value={seo.ogImage}
                onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })}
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
        </div>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        folder="creative-tanks/general"
        onSelect={(url) => setSeo((s) => ({ ...s, ogImage: url }))}
        onClose={() => setMediaOpen(false)}
      />
    </form>
  );
}
