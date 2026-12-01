"use client";

import React, { useState, useEffect } from "react";
import { X, Upload, Search, Check, Image as ImageIcon, Loader2 } from "lucide-react";

interface MediaPickerModalProps {
  open: boolean;
  folder?: string;
  multiple?: boolean;
  onSelect: (url: string) => void;
  onClose: () => void;
}

export default function MediaPickerModal({
  open,
  folder = "creative-tanks/projects",
  multiple = false,
  onSelect,
  onClose,
}: MediaPickerModalProps) {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [altText, setAltText] = useState("");

  const loadAssets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      if (data.success) setAssets(data.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadAssets();
  }, [open, search]);

  if (!open) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      alert(`File "${oversized.name}" exceeds 10MB limit`);
      return;
    }

    setUploading(true);
    try {
      const sigRes = await fetch("/api/admin/media/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      const sigJson = await sigRes.json();
      const sig = sigJson.data;

      for (const file of files) {
        let secureUrl = "";
        let publicId = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
        let width: number | undefined;
        let height: number | undefined;

        if (sig?.configured) {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", sig.apiKey);
          formData.append("timestamp", String(sig.timestamp));
          formData.append("signature", sig.signature);
          formData.append("folder", sig.folder);

          const cldRes = await fetch(
            `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
            { method: "POST", body: formData }
          );
          const cldJson = await cldRes.json();
          if (!cldRes.ok) throw new Error(cldJson.error?.message || "Cloudinary upload failed");
          secureUrl = cldJson.secure_url;
          publicId = cldJson.public_id;
          width = cldJson.width;
          height = cldJson.height;
        } else {
          // Fallback preview data URI if Cloudinary env keys are demo/unconfigured
          secureUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.readAsDataURL(file);
          });
        }

        const saveRes = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId,
            filename: file.name,
            secureUrl,
            resourceType: file.type.startsWith("video") ? "video" : "image",
            format: file.name.split(".").pop() || "webp",
            width,
            height,
            bytes: file.size,
            altText: altText || file.name,
            folder,
          }),
        });

        const saved = await saveRes.json();
        if (saved.success) {
          setAssets((prev) => [saved.data, ...prev]);
          onSelect(saved.data.secureUrl);
        }
      }
      onClose();
    } catch (err: any) {
      alert(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCustomUrl = async () => {
    if (!customUrl.trim()) return;
    setUploading(true);
    try {
      const saveRes = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicId: `${folder}/external-${Date.now()}`,
          filename: customUrl.split("/").pop()?.split("?")[0] || "external-media",
          secureUrl: customUrl.trim(),
          resourceType: "image",
          format: "webp",
          altText: altText || "External asset",
          folder,
        }),
      });
      const saved = await saveRes.json();
      if (saved.success) {
        onSelect(saved.data.secureUrl);
        onClose();
      } else {
        onSelect(customUrl.trim());
        onClose();
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-[#121720] border border-[#242C38] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 bg-[#0D1016] border-b border-[#242C38] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-4 h-4 text-[#FF6B2C]" />
            <h3 className="text-sm font-bold text-[#F5F7FA]">Cloudinary Media Picker</h3>
          </div>
          <button onClick={onClose} className="text-[#8B96A5] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 border-b border-[#242C38] grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#0D1016]/50">
          <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#FF6B2C]/60 bg-[#FF6B2C]/5 hover:bg-[#FF6B2C]/10 cursor-pointer text-xs font-semibold text-[#F5F7FA]">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#FF6B2C]" />
            ) : (
              <Upload className="w-4 h-4 text-[#FF6B2C]" />
            )}
            <span>{uploading ? "Uploading..." : "Upload File to Cloudinary"}</span>
            <input
              type="file"
              accept="image/*,video/*"
              multiple={multiple}
              className="hidden"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>

          <div className="flex items-center gap-2">
            <input
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Or paste HTTPS image URL..."
              className="flex-1 px-3 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveCustomUrl}
              disabled={!customUrl.trim() || uploading}
              className="px-3.5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold disabled:opacity-50"
            >
              Use URL
            </button>
          </div>
        </div>

        <div className="px-5 pt-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search existing assets..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
            />
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-[#8B96A5]">Loading assets...</div>
          ) : assets.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8B96A5]">
              No matching media assets found. Upload or paste a URL above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {assets.map((asset) => (
                <button
                  key={asset._id || asset.publicId}
                  type="button"
                  onClick={() => {
                    onSelect(asset.secureUrl);
                    onClose();
                  }}
                  className="group relative rounded-xl overflow-hidden bg-[#08090D] border border-[#242C38] hover:border-[#FF6B2C] text-left transition-all"
                >
                  <div className="aspect-[4/3] bg-black/40">
                    <img
                      src={asset.secureUrl}
                      alt={asset.altText || asset.filename}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2 text-[11px] text-[#F5F7FA] truncate font-medium">
                    {asset.filename}
                  </div>
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#FF6B2C] text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
