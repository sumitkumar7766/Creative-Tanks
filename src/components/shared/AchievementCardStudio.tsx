"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Download, Copy, Check, Share2, Sparkles } from "lucide-react";

const FORMAT_DIMENSIONS: Record<string, { w: number; h: number }> = {
  "1080x1080": { w: 1080, h: 1080 },
  "1200x630": { w: 1200, h: 630 },
  "1080x1350": { w: 1080, h: 1350 },
};

const STYLES: Record<
  string,
  { bg: string; bg2: string; accent: string; text: string; muted: string; border: string }
> = {
  orange_black: {
    bg: "#08090D",
    bg2: "#1A0D07",
    accent: "#FF6B2C",
    text: "#F5F7FA",
    muted: "#94A3B8",
    border: "#FF6B2C",
  },
  minimal_white: {
    bg: "#F8FAFC",
    bg2: "#E2E8F0",
    accent: "#EA580C",
    text: "#0F172A",
    muted: "#475569",
    border: "#CBD5E1",
  },
  premium_dark: {
    bg: "#0B0F17",
    bg2: "#161E2E",
    accent: "#FF9B45",
    text: "#FFFFFF",
    muted: "#8B96A5",
    border: "#242C38",
  },
  cinematic_winner: {
    bg: "#070709",
    bg2: "#241208",
    accent: "#F59E0B",
    text: "#FFFFFF",
    muted: "#CBD5E1",
    border: "#F59E0B",
  },
};

export interface CardSourceOption {
  id: string;
  cardType: "hackathon_winner" | "achievement" | "project_contributor";
  title: string;
  subtitle: string;
  eventOrOrg: string;
  positionOrRole: string;
  projectTitle?: string;
  dateLabel: string;
  technologies: string[];
}

export default function AchievementCardStudio({
  memberName,
  sources,
}: {
  memberName: string;
  sources: CardSourceOption[];
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [style, setStyle] = useState<keyof typeof STYLES>("orange_black");
  const [format, setFormat] = useState<keyof typeof FORMAT_DIMENSIONS>("1080x1080");
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const current = sources[selectedIdx];

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !current) return;
    const { w, h } = FORMAT_DIMENSIONS[format];
    const palette = STYLES[style];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Gradient Background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, palette.bg);
    grad.addColorStop(1, palette.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Outer frame
    const pad = 48;
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Brand Header
    ctx.fillStyle = palette.accent;
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("CREATIVE TANKS  //  VERIFIED CREDENTIAL", pad + 44, pad + 78);

    // Badge pill
    const badgeLabel =
      current.cardType === "hackathon_winner"
        ? "HACKATHON RECOGNITION"
        : current.cardType === "project_contributor"
        ? "PROJECT CONTRIBUTOR"
        : "OFFICIAL ACHIEVEMENT";
    ctx.fillStyle = palette.accent;
    ctx.font = "bold 24px monospace";
    ctx.fillText(badgeLabel, pad + 44, pad + 145);

    // Member Name
    ctx.fillStyle = palette.text;
    ctx.font = `900 ${h < 700 ? 44 : 56}px sans-serif`;
    ctx.fillText(memberName, pad + 44, pad + 220);

    // Position / Role Highlight
    ctx.fillStyle = palette.accent;
    ctx.font = `800 ${h < 700 ? 32 : 40}px sans-serif`;
    ctx.fillText(current.positionOrRole.toUpperCase(), pad + 44, pad + 282);

    // Title (wrap up to 2 lines)
    ctx.fillStyle = palette.text;
    ctx.font = `bold ${h < 700 ? 30 : 38}px sans-serif`;
    const words = current.title.split(" ");
    let line = "";
    let y = pad + 356;
    const maxWidth = w - (pad + 44) * 2;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth) {
        ctx.fillText(line, pad + 44, y);
        line = word;
        y += 46;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, pad + 44, y);

    // Organizer & Year
    ctx.fillStyle = palette.muted;
    ctx.font = "600 26px sans-serif";
    ctx.fillText(`${current.eventOrOrg}  •  ${current.dateLabel}`, pad + 44, y + 58);

    // Tech stack footer
    const techText = (current.technologies || []).slice(0, 6).join("  •  ");
    if (techText) {
      ctx.fillStyle = palette.accent;
      ctx.font = "bold 22px monospace";
      ctx.fillText(techText, pad + 44, h - pad - 88);
    }

    // Verified Stamp
    ctx.fillStyle = palette.muted;
    ctx.font = "600 20px sans-serif";
    ctx.fillText("Verified by Creative Tanks Agency OS", pad + 44, h - pad - 40);
  }, [current, format, style, memberName]);

  useEffect(() => {
    drawCard();
  }, [drawCard]);

  const downloadImage = (mime: "image/png" | "image/jpeg", ext: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL(mime, 0.95);
    const a = document.createElement("a");
    a.href = url;
    a.download = `creative-tanks-${format}.${ext}`;
    a.click();
  };

  const generateShareLink = async () => {
    if (!current) return;
    setSaving(true);
    try {
      const res = await fetch("/api/team/achievement-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardType: current.cardType,
          sourceId: current.id,
          style,
          format,
        }),
      });
      const json = await res.json();
      if (json.success && json.data?.shareSlug) {
        const origin =
          typeof window !== "undefined" &&
          !window.location.origin.includes("localhost") &&
          !window.location.origin.includes("127.0.0.1")
            ? window.location.origin
            : "https://www.creativetanks.online";
        const link = `${origin}/achievements/cards/${json.data.shareSlug}`;
        setShareUrl(link);
      } else {
        alert(json.error || "Could not generate share link");
      }
    } finally {
      setSaving(false);
    }
  };

  if (sources.length === 0) {
    return (
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5]">
        Achievement cards require at least one Admin-Verified Achievement, Approved Hackathon, or Assigned Project.
      </div>
    );
  }

  return (
    <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-5">
      <div className="flex items-center gap-2 text-sm font-black">
        <Sparkles className="w-4 h-4 text-[#FF6B2C]" />
        <span>Shareable Achievement Card Studio</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block text-[#8B96A5] mb-1">Verified Source</label>
          <select
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-white"
          >
            {sources.map((s, idx) => (
              <option key={s.id + idx} value={idx}>
                [{s.cardType.replace("_", " ")}] {s.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[#8B96A5] mb-1">Design Style</label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-white"
          >
            <option value="orange_black">Creative Tanks Orange-Black</option>
            <option value="minimal_white">Minimal White</option>
            <option value="premium_dark">Premium Dark</option>
            <option value="cinematic_winner">Cinematic Winner</option>
          </select>
        </div>

        <div>
          <label className="block text-[#8B96A5] mb-1">Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as any)}
            className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-white"
          >
            <option value="1080x1080">1080 × 1080 Square</option>
            <option value="1200x630">1200 × 630 Landscape</option>
            <option value="1080x1350">1080 × 1350 Portrait</option>
          </select>
        </div>
      </div>

      {/* Live Preview */}
      <div className="bg-[#08090D] border border-[#242C38] rounded-2xl p-4 flex justify-center">
        <canvas ref={canvasRef} className="max-w-full max-h-[420px] rounded-xl shadow-2xl" />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => downloadImage("image/png", "png")}
          className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Download PNG
        </button>
        <button
          type="button"
          onClick={() => downloadImage("image/jpeg", "jpg")}
          className="px-4 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Download JPG
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={generateShareLink}
          className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
        >
          <Share2 className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Generate Share Link"}
        </button>
      </div>

      {shareUrl && (
        <div className="p-3 rounded-xl bg-[#0D1016] border border-emerald-500/40 flex items-center justify-between gap-2 text-xs">
          <span className="text-emerald-300 truncate font-mono">{shareUrl}</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="px-2.5 py-1 rounded bg-white/10 text-white font-semibold shrink-0 inline-flex items-center gap-1"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
