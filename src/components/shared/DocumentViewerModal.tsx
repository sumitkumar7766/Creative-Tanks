"use client";

import React, { useEffect } from "react";
import { X, Download, ExternalLink, FileText } from "lucide-react";

export function buildPlatformFileUrl(
  rawUrl: string,
  fileName?: string,
  download = false
): string {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("data:")) return rawUrl;
  const params = new URLSearchParams({ url: rawUrl });
  if (fileName) params.set("name", fileName);
  if (download) params.set("download", "1");
  return `/api/media/file?${params.toString()}`;
}

function getViewerMode(rawUrl: string): {
  kind: "image" | "pdf" | "drive" | "office" | "external";
  embedUrl: string;
} {
  const lower = rawUrl.toLowerCase().split("?")[0];

  if (rawUrl.startsWith("data:image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(lower)) {
    return {
      kind: "image",
      embedUrl: rawUrl.startsWith("data:") ? rawUrl : buildPlatformFileUrl(rawUrl),
    };
  }

  const driveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return {
      kind: "drive",
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  if (rawUrl.startsWith("data:application/pdf") || /\.pdf$/i.test(lower)) {
    return {
      kind: "pdf",
      embedUrl: rawUrl.startsWith("data:") ? rawUrl : buildPlatformFileUrl(rawUrl),
    };
  }

  if (/\.(pptx?|docx?|xlsx?)$/i.test(lower)) {
    return {
      kind: "office",
      embedUrl: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(rawUrl)}`,
    };
  }

  return {
    kind: "external",
    embedUrl: buildPlatformFileUrl(rawUrl),
  };
}

export default function DocumentViewerModal({
  open,
  title,
  fileUrl,
  onClose,
}: {
  open: boolean;
  title: string;
  fileUrl: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !fileUrl) return null;

  const { kind, embedUrl } = getViewerMode(fileUrl);
  const downloadHref = buildPlatformFileUrl(fileUrl, title, true);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-2xl bg-[#0D1016] border border-[#242C38] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#242C38] bg-[#121720] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#FF6B2C] shrink-0" />
            <h3 className="text-sm font-bold text-white truncate">{title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={downloadHref}
              download={title}
              className="px-3 py-1.5 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7f47] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </a>
            <a
              href={embedUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" /> New Tab
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#08090D] p-3 sm:p-4 overflow-auto flex items-center justify-center min-h-[60vh]">
          {kind === "image" ? (
            <img
              src={embedUrl}
              alt={title}
              className="max-w-full max-h-[75vh] rounded-xl object-contain"
            />
          ) : (
            <iframe
              src={embedUrl}
              title={title}
              className="w-full h-[75vh] rounded-xl border border-white/10 bg-white"
            />
          )}
        </div>
      </div>
    </div>
  );
}
