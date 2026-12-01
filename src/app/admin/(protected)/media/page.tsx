"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import ConfirmModal from "@/components/admin/ConfirmModal";
import {
  Upload,
  Search,
  Copy,
  Trash2,
  X,
  Image as ImageIcon,
  Save,
  Loader2,
  AlertCircle,
} from "lucide-react";

const FOLDERS = [
  { id: "all", label: "All Folders" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
  { id: "services", label: "Services" },
  { id: "team", label: "Team" },
  { id: "testimonials", label: "Testimonials" },
  { id: "general", label: "General" },
];

export default function AdminMediaPage() {
  const { showToast } = useToast();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [folder, setFolder] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [uploadFolder, setUploadFolder] = useState("creative-tanks/projects");
  const [uploading, setUploading] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [altDraft, setAltDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ folder, type: typeFilter, search });
      const res = await fetch(`/api/admin/media?${qs}`);
      const json = await res.json();
      if (json.success) setAssets(json.data || []);
    } finally {
      setLoading(false);
    }
  }, [folder, typeFilter, search]);

  useEffect(() => {
    const t = setTimeout(loadAssets, 200);
    return () => clearTimeout(t);
  }, [loadAssets]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);

    try {
      const sigRes = await fetch("/api/admin/media/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: uploadFolder }),
      });
      const sigJson = await sigRes.json();
      const sig = sigJson.data;

      for (const file of Array.from(fileList)) {
        if (file.size > 10 * 1024 * 1024) {
          showToast(`${file.name} exceeds 10MB limit`, "error");
          continue;
        }

        let secureUrl = "";
        let publicId = `${uploadFolder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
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
          if (!cldRes.ok) {
            showToast(cldJson.error?.message || "Cloudinary upload failed", "error");
            continue;
          }
          secureUrl = cldJson.secure_url;
          publicId = cldJson.public_id;
          width = cldJson.width;
          height = cldJson.height;
        } else {
          secureUrl = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.readAsDataURL(file);
          });
        }

        await fetch("/api/admin/media", {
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
            altText: file.name,
            folder: uploadFolder,
          }),
        });
      }

      showToast("Media uploaded successfully!");
      loadAssets();
    } finally {
      setUploading(false);
    }
  };

  const handleSaveAlt = async () => {
    if (!selectedAsset) return;
    const res = await fetch(`/api/admin/media/${selectedAsset._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText: altDraft }),
    });
    const json = await res.json();
    if (json.success) {
      setSelectedAsset(json.data);
      showToast("Alt text updated");
      loadAssets();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget._id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        showToast("Asset deleted");
        if (selectedAsset?._id === deleteTarget._id) setSelectedAsset(null);
        loadAssets();
      } else {
        showToast(json.error || "Cannot delete referenced media", "error");
      }
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast("Media URL copied to clipboard");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#F5F7FA]">Cloudinary Media Library</h1>
          <p className="text-xs text-[#8B96A5]">
            Signed cloud uploads, folder organization, metadata editing, and reference-safe deletion.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs text-[#F5F7FA]"
          >
            <option value="creative-tanks/projects">Folder: Projects</option>
            <option value="creative-tanks/achievements">Folder: Achievements</option>
            <option value="creative-tanks/services">Folder: Services</option>
            <option value="creative-tanks/team">Folder: Team</option>
            <option value="creative-tanks/testimonials">Folder: Testimonials</option>
            <option value="creative-tanks/general">Folder: General</option>
          </select>

          <label className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2 cursor-pointer">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{uploading ? "Uploading..." : "Upload Files"}</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="rounded-2xl border border-dashed border-[#242C38] hover:border-[#FF6B2C] bg-[#121720]/60 p-4 text-center text-xs text-[#8B96A5] transition-colors"
      >
        Drag and drop images or videos here to upload directly into{" "}
        <span className="font-mono text-[#FF6B2C]">{uploadFolder}</span>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FOLDERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFolder(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                folder === f.id
                  ? "bg-[#FF6B2C] text-white"
                  : "bg-[#08090D] text-[#8B96A5] hover:text-white border border-[#242C38]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename or tag..."
              className="pl-9 pr-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={selectedAsset ? "lg:col-span-8" : "lg:col-span-12"}>
          {loading ? (
            <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
              Loading media library...
            </div>
          ) : assets.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#8B96A5] rounded-2xl bg-[#121720] border border-[#242C38]">
              No media assets found.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset._id}
                  onClick={() => {
                    setSelectedAsset(asset);
                    setAltDraft(asset.altText || "");
                  }}
                  className={`cursor-pointer rounded-2xl bg-[#121720] border overflow-hidden transition-all ${
                    selectedAsset?._id === asset._id
                      ? "border-[#FF6B2C]"
                      : "border-[#242C38] hover:border-white/20"
                  }`}
                >
                  <div className="aspect-[4/3] bg-black/40">
                    <img
                      src={asset.secureUrl}
                      alt={asset.altText || asset.filename}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="text-xs font-semibold text-[#F5F7FA] truncate">
                      {asset.filename}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#8B96A5]">
                      <span>{asset.format}</span>
                      <span>{asset.bytes ? `${Math.round(asset.bytes / 1024)} KB` : "CDN"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Media Detail Drawer */}
        {selectedAsset && (
          <div className="lg:col-span-4 rounded-2xl bg-[#121720] border border-[#242C38] p-5 space-y-4 h-fit sticky top-20">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF6B2C]">
                Asset Details
              </h3>
              <button onClick={() => setSelectedAsset(null)} className="text-[#8B96A5]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <img
              src={selectedAsset.secureUrl}
              alt={selectedAsset.altText || selectedAsset.filename}
              className="w-full aspect-video object-cover rounded-xl border border-[#242C38]"
            />

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[#8B96A5]">Public ID:</span>
                <div className="font-mono text-[11px] text-[#F5F7FA] break-all">
                  {selectedAsset.publicId}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8B96A5]">Folder:</span>
                <span className="font-mono text-[#F5F7FA]">{selectedAsset.folder}</span>
              </div>
              {selectedAsset.width && (
                <div className="flex justify-between">
                  <span className="text-[#8B96A5]">Dimensions:</span>
                  <span className="font-mono text-[#F5F7FA]">
                    {selectedAsset.width}×{selectedAsset.height}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] text-[#8B96A5] mb-1">Alt Text</label>
              <div className="flex gap-2">
                <input
                  value={altDraft}
                  onChange={(e) => setAltDraft(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA]"
                />
                <button
                  onClick={handleSaveAlt}
                  className="px-3 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[#242C38]">
              <button
                onClick={() => copyUrl(selectedAsset.secureUrl)}
                className="flex-1 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5 text-[#FF6B2C]" /> Copy URL
              </button>
              <button
                onClick={() => setDeleteTarget(selectedAsset)}
                className="px-4 py-2 rounded-xl bg-red-500/15 text-red-400 text-xs font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Media Asset?"
        description={`Delete "${deleteTarget?.filename}"? Assets referenced by published projects, services, or achievements are protected from accidental deletion.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
