"use client";

import React, { useState } from "react";
import { Image, Upload, Trash2, ExternalLink, ShieldCheck } from "lucide-react";

export default function AdminMediaPage() {
  const [activeFolder, setActiveFolder] = useState("all");

  const sampleMedia = [
    {
      publicId: "creative-tanks/projects/gaonly-cover",
      url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80",
      folder: "projects",
      format: "webp",
      size: "248 KB",
    },
    {
      publicId: "creative-tanks/projects/jaltrix-cover",
      url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&auto=format&fit=crop&q=80",
      folder: "projects",
      format: "webp",
      size: "312 KB",
    },
    {
      publicId: "creative-tanks/achievements/ku-cert",
      url: "/images/ui-reference.jpg",
      folder: "achievements",
      format: "jpg",
      size: "481 KB",
    },
    {
      publicId: "creative-tanks/team/sumit-avatar",
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80",
      folder: "team",
      format: "jpg",
      size: "115 KB",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Media Library (Cloudinary)</h1>
          <p className="text-xs text-slate-400 mt-1">
            Store, optimize, and serve project screenshots, certificates, and team media assets.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#FF6B35] hover:bg-[#ff5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30">
          <Upload className="w-4 h-4" />
          <span>Upload Asset</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#0E1015] border border-white/10 flex items-center gap-3 text-xs">
        <span className="text-slate-400">Filter Folder:</span>
        {["all", "projects", "achievements", "team"].map((f) => (
          <button
            key={f}
            onClick={() => setActiveFolder(f)}
            className={`px-3 py-1.5 rounded-xl capitalize font-semibold transition-colors ${
              activeFolder === f
                ? "bg-[#FF6B35] text-white"
                : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {sampleMedia
          .filter((m) => activeFolder === "all" || m.folder === activeFolder)
          .map((item) => (
            <div
              key={item.publicId}
              className="rounded-3xl bg-[#0E1015] border border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-[4/3] bg-slate-900 relative">
                <img
                  src={item.url}
                  alt={item.publicId}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 space-y-2">
                <div className="text-xs font-mono font-bold text-white truncate">
                  {item.publicId}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Folder: {item.folder}</span>
                  <span>{item.size}</span>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
