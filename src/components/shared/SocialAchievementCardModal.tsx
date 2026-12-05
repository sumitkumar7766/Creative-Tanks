"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Download,
  Copy,
  Check,
  Share2,
  X,
  ExternalLink,
  Users,
  Trophy,
  Award,
  MessageCircle,
} from "lucide-react";

export interface ShareCardMemberInfo {
  name: string;
  username?: string;
  id?: string;
  designation?: string;
  avatar?: string;
  profileUrl?: string;
  isLeader?: boolean;
}

export interface SocialAchievementData {
  id?: string;
  title: string;
  eventName?: string;
  organizer?: string;
  position?: string;
  prizeAmount?: string;
  year?: string | number;
  category?: string;
  description?: string;
  technologies?: string[];
  shareUrl?: string;
  members?: ShareCardMemberInfo[];
}

const FORMAT_DIMENSIONS = {
  "1080x1080": { w: 1080, h: 1080, label: "1080 × 1080 (Square)" },
  "1200x630": { w: 1200, h: 630, label: "1200 × 630 (LinkedIn / X)" },
  "1080x1350": { w: 1080, h: 1350, label: "1080 × 1350 (Portrait)" },
} as const;

const THEMES = {
  orange_obsidian: {
    label: "Creative Tanks Orange",
    bg1: "#07090E",
    bg2: "#1C0D06",
    cardBg: "rgba(18, 23, 32, 0.72)",
    accent: "#FF6B2C",
    accentSoft: "rgba(255, 107, 44, 0.16)",
    text: "#F8FAFC",
    muted: "#94A3B8",
    border: "rgba(255, 107, 44, 0.55)",
    chipBg: "rgba(255, 255, 255, 0.06)",
  },
  executive_gold: {
    label: "Executive Gold",
    bg1: "#08090C",
    bg2: "#211607",
    cardBg: "rgba(20, 17, 12, 0.75)",
    accent: "#F59E0B",
    accentSoft: "rgba(245, 158, 11, 0.16)",
    text: "#FFFFFF",
    muted: "#CBD5E1",
    border: "rgba(245, 158, 11, 0.6)",
    chipBg: "rgba(255, 255, 255, 0.07)",
  },
  minimal_studio: {
    label: "Studio Clean Light",
    bg1: "#F8FAFC",
    bg2: "#E2E8F0",
    cardBg: "rgba(255, 255, 255, 0.85)",
    accent: "#EA580C",
    accentSoft: "rgba(234, 88, 12, 0.12)",
    text: "#0F172A",
    muted: "#475569",
    border: "rgba(203, 213, 225, 0.9)",
    chipBg: "rgba(15, 23, 42, 0.06)",
  },
  cyber_indigo: {
    label: "Cyber Indigo",
    bg1: "#070B16",
    bg2: "#111A36",
    cardBg: "rgba(15, 23, 42, 0.78)",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.15)",
    text: "#F8FAFC",
    muted: "#94A3B8",
    border: "rgba(56, 189, 248, 0.5)",
    chipBg: "rgba(255, 255, 255, 0.06)",
  },
} as const;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth) {
      if (line) {
        lines.push(line);
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:!?]*$/, "")}...`;
          return lines;
        }
        line = word;
      } else {
        lines.push(word);
        line = "";
      }
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export function resolveMemberHref(m: ShareCardMemberInfo): string | null {
  if (m.profileUrl) return m.profileUrl;
  if (m.username) return `/team/${m.username}`;
  if (m.id) return `/team/${m.id}`;
  return null;
}

export function SocialAchievementCardModal({
  achievement,
  open,
  onClose,
}: {
  achievement: SocialAchievementData;
  open: boolean;
  onClose: () => void;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<keyof typeof THEMES>("orange_obsidian");
  const [format, setFormat] = useState<keyof typeof FORMAT_DIMENSIONS>("1080x1080");
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);

  const origin =
    typeof window !== "undefined" &&
    !window.location.origin.includes("localhost") &&
    !window.location.origin.includes("127.0.0.1")
      ? window.location.origin
      : "https://www.creativetanks.online";

  const canonicalShareUrl = useMemo(() => {
    const raw = achievement.shareUrl || "/achievements";
    return raw.startsWith("http") ? raw : `${origin}${raw}`;
  }, [achievement.shareUrl, origin]);

  const membersList = useMemo(() => achievement.members || [], [achievement.members]);

  const captionText = useMemo(() => {
    const pos = achievement.position ? ` (${achievement.position})` : "";
    const org = achievement.organizer || achievement.eventName || "Creative Tanks";
    const yearStr = achievement.year ? ` • ${achievement.year}` : "";
    const memberCredits = membersList
      .map((m) => {
        const href = resolveMemberHref(m);
        const abs = href ? (href.startsWith("http") ? href : `${origin}${href}`) : "";
        return `• ${m.name}${m.isLeader ? " (Leader)" : ""}${m.designation ? ` — ${m.designation}` : ""}${abs ? ` (${abs})` : ""}`;
      })
      .join("\n");

    return [
      `🏆 ${achievement.title}${pos}`,
      `Organizer: ${org}${yearStr}`,
      achievement.prizeAmount ? `Honor / Prize: ${achievement.prizeAmount}` : "",
      achievement.description ? `\n${achievement.description}` : "",
      memberCredits ? `\nTeam Members:\n${memberCredits}` : "",
      `\nVerified Credential: ${canonicalShareUrl}`,
      `\n#CreativeTanks #Innovation #Achievement #Engineering`,
    ]
      .filter(Boolean)
      .join("\n");
  }, [achievement, membersList, origin, canonicalShareUrl]);

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = FORMAT_DIMENSIONS[format];
    const t = THEMES[theme];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLandscape = format === "1200x630";

    // Background Gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, t.bg1);
    grad.addColorStop(1, t.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle Glows
    const glow1 = ctx.createRadialGradient(w * 0.85, h * 0.15, 10, w * 0.85, h * 0.15, w * 0.55);
    glow1.addColorStop(0, t.accentSoft);
    glow1.addColorStop(1, "transparent");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, w, h);

    const glow2 = ctx.createRadialGradient(w * 0.15, h * 0.88, 10, w * 0.15, h * 0.88, w * 0.45);
    glow2.addColorStop(0, t.accentSoft);
    glow2.addColorStop(1, "transparent");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, w, h);

    // Inner Card Frame
    const pad = isLandscape ? 32 : 46;
    drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, 28);
    ctx.fillStyle = t.cardBg;
    ctx.fill();
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 3;
    ctx.stroke();

    const innerX = pad + (isLandscape ? 42 : 52);
    const contentW = w - innerX * 2;
    let cursorY = pad + (isLandscape ? 54 : 74);

    // Header: Brand & Year
    ctx.fillStyle = t.accent;
    ctx.font = `900 ${isLandscape ? 20 : 24}px sans-serif`;
    ctx.fillText("CREATIVE TANKS  //  VERIFIED ACHIEVEMENT", innerX, cursorY);

    if (achievement.year) {
      const yearStr = String(achievement.year);
      ctx.font = `700 ${isLandscape ? 18 : 22}px monospace`;
      const yw = ctx.measureText(yearStr).width;
      ctx.fillStyle = t.muted;
      ctx.fillText(yearStr, innerX + contentW - yw, cursorY);
    }

    cursorY += isLandscape ? 32 : 44;

    // Position / Honor Pill
    const badgeText = String(achievement.position || "RECOGNIZED ACHIEVEMENT").toUpperCase();
    ctx.font = `800 ${isLandscape ? 18 : 22}px sans-serif`;
    const badgeW = Math.min(contentW, ctx.measureText(badgeText).width + 44);
    const badgeH = isLandscape ? 38 : 46;
    drawRoundedRect(ctx, innerX, cursorY, badgeW, badgeH, 999);
    ctx.fillStyle = t.accentSoft;
    ctx.fill();
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = t.accent;
    ctx.fillText(badgeText, innerX + 22, cursorY + (isLandscape ? 26 : 31));

    if (achievement.prizeAmount) {
      const prizeTxt = `Prize: ${achievement.prizeAmount}`;
      ctx.font = `700 ${isLandscape ? 18 : 22}px sans-serif`;
      const pw = ctx.measureText(prizeTxt).width;
      if (badgeW + pw + 24 <= contentW) {
        ctx.fillStyle = t.text;
        ctx.fillText(prizeTxt, innerX + badgeW + 22, cursorY + (isLandscape ? 26 : 31));
      }
    }

    cursorY += badgeH + (isLandscape ? 34 : 48);

    // Main Achievement Title
    const titleFontSize = isLandscape ? 42 : format === "1080x1350" ? 56 : 48;
    ctx.font = `900 ${titleFontSize}px sans-serif`;
    ctx.fillStyle = t.text;
    const titleLines = wrapLines(ctx, achievement.title, contentW, isLandscape ? 2 : 3);
    for (const ln of titleLines) {
      ctx.fillText(ln, innerX, cursorY);
      cursorY += titleFontSize * 1.18;
    }

    // Organizer / Event
    const orgLine = [achievement.eventName, achievement.organizer].filter(Boolean).join("  •  ");
    if (orgLine) {
      cursorY += isLandscape ? 4 : 10;
      ctx.font = `600 ${isLandscape ? 20 : 25}px sans-serif`;
      ctx.fillStyle = t.muted;
      const orgLines = wrapLines(ctx, orgLine, contentW, 1);
      if (orgLines[0]) ctx.fillText(orgLines[0], innerX, cursorY);
      cursorY += isLandscape ? 30 : 40;
    }

    // Description (when space allows, especially Portrait & Square)
    if (achievement.description && !isLandscape) {
      cursorY += 8;
      ctx.font = "400 23px sans-serif";
      ctx.fillStyle = t.muted;
      const descLines = wrapLines(
        ctx,
        achievement.description,
        contentW,
        format === "1080x1350" ? 4 : 2
      );
      for (const dl of descLines) {
        ctx.fillText(dl, innerX, cursorY);
        cursorY += 32;
      }
    }

    // Team Members Highlight Box
    const footerReserve = isLandscape ? 82 : 120;
    const memberBoxH = isLandscape ? 116 : format === "1080x1350" ? 270 : 185;
    const memberBoxY = h - pad - footerReserve - memberBoxH;

    if (membersList.length > 0 && memberBoxY > cursorY + 14) {
      drawRoundedRect(ctx, innerX, memberBoxY, contentW, memberBoxH, 20);
      ctx.fillStyle = t.chipBg;
      ctx.fill();
      ctx.strokeStyle = t.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = `800 ${isLandscape ? 15 : 18}px monospace`;
      ctx.fillStyle = t.accent;
      ctx.fillText(
        `TEAM MEMBERS (${membersList.length})`,
        innerX + 24,
        memberBoxY + (isLandscape ? 30 : 34)
      );

      const maxShown = isLandscape ? 4 : format === "1080x1350" ? 6 : 4;
      const shown = membersList.slice(0, maxShown);
      const cols = isLandscape || shown.length > 2 ? 2 : 1;
      const colW = (contentW - 48) / cols;
      const rowStartY = memberBoxY + (isLandscape ? 58 : 70);
      const rowStep = isLandscape ? 32 : 44;

      shown.forEach((m, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const mx = innerX + 24 + col * colW;
        const my = rowStartY + row * rowStep;

        const label = `${m.name}${m.isLeader ? " ★" : ""}${m.designation ? ` · ${m.designation}` : ""}`;
        ctx.font = `700 ${isLandscape ? 17 : 21}px sans-serif`;
        ctx.fillStyle = t.text;
        const truncated = wrapLines(ctx, label, colW - 18, 1)[0] || m.name;
        ctx.fillText(truncated, mx, my);

        const profilePath = resolveMemberHref(m);
        if (profilePath && !isLandscape) {
          ctx.font = "500 15px monospace";
          ctx.fillStyle = t.muted;
          const shortLink = `creativetanks.online${profilePath.startsWith("/") ? profilePath : `/${profilePath}`}`;
          ctx.fillText(wrapLines(ctx, shortLink, colW - 18, 1)[0] || "", mx, my + 19);
        }
      });

      if (membersList.length > maxShown) {
        ctx.font = "600 16px sans-serif";
        ctx.fillStyle = t.accent;
        ctx.fillText(
          `+${membersList.length - maxShown} more team members`,
          innerX + 24,
          memberBoxY + memberBoxH - 14
        );
      }
    }

    // Technologies Strip (just above footer)
    const techList = (achievement.technologies || []).slice(0, 6);
    if (techList.length > 0 && !isLandscape) {
      ctx.font = "bold 19px monospace";
      ctx.fillStyle = t.accent;
      ctx.fillText(techList.join("  •  "), innerX, h - pad - 76);
    }

    // Bottom Divider & Verified URL
    const dividerY = h - pad - (isLandscape ? 54 : 60);
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerX, dividerY);
    ctx.lineTo(innerX + contentW, dividerY);
    ctx.stroke();

    const footerY = h - pad - (isLandscape ? 24 : 26);
    ctx.font = `600 ${isLandscape ? 16 : 19}px sans-serif`;
    ctx.fillStyle = t.muted;
    ctx.fillText("Creative Tanks Agency OS", innerX, footerY);

    const displayLink = canonicalShareUrl.replace(/^https?:\/\//, "");
    ctx.font = `700 ${isLandscape ? 16 : 19}px monospace`;
    ctx.fillStyle = t.accent;
    const truncatedUrl = wrapLines(ctx, displayLink, contentW * 0.62, 1)[0] || displayLink;
    const linkW = ctx.measureText(truncatedUrl).width;
    ctx.fillText(truncatedUrl, innerX + contentW - linkW, footerY);
  }, [achievement, format, theme, membersList, canonicalShareUrl]);

  useEffect(() => {
    if (!open) return;
    drawCard();
  }, [open, drawCard]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const downloadImage = (mime: "image/png" | "image/jpeg", ext: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL(mime, 0.96);
    const link = document.createElement("a");
    const slugSafe = achievement.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    link.href = dataUrl;
    link.download = `${slugSafe || "creative-tanks-achievement"}-${format}.${ext}`;
    link.click();
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSharingNative(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png", 0.96)
      );
      if (blob && typeof navigator !== "undefined" && navigator.share) {
        const file = new File([blob], "creative-tanks-achievement.png", { type: "image/png" });
        const sharePayload: ShareData = {
          title: achievement.title,
          text: captionText,
          url: canonicalShareUrl,
        };
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ ...sharePayload, files: [file] });
        } else {
          await navigator.share(sharePayload);
        }
        return;
      }
      await navigator.clipboard.writeText(captionText);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      // User dismissed share sheet
    } finally {
      setSharingNative(false);
    }
  };

  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalShareUrl)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    `🏆 ${achievement.title}${achievement.position ? ` — ${achievement.position}` : ""}\n`
  )}&url=${encodeURIComponent(canonicalShareUrl)}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(captionText)}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl bg-[#0D1016] border border-[#242C38] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-5 py-4 border-b border-[#242C38] bg-[#121720] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/35 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#FF6B2C]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white">
                Share Achievement on Social Media
              </h2>
              <p className="text-[11px] text-[#8B96A5]">
                Customize card design, download HD visual, and view all team member links
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl bg-white/5 hover:bg-[#FF6B2C]/20 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Canvas Card Preview & Controls */}
          <div className="lg:col-span-3 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#8B96A5] font-semibold mb-1">Card Theme</label>
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as keyof typeof THEMES)}
                  className="w-full px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-white"
                >
                  {Object.entries(THEMES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[#8B96A5] font-semibold mb-1">Social Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as keyof typeof FORMAT_DIMENSIONS)}
                  className="w-full px-3 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-white"
                >
                  {Object.entries(FORMAT_DIMENSIONS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-[#07090D] border border-[#242C38] p-4 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[420px] rounded-xl shadow-2xl"
              />
            </div>

            {/* Download & Social Share Buttons */}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => downloadImage("image/png", "png")}
                className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7f47] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </button>
              <button
                type="button"
                onClick={() => downloadImage("image/jpeg", "jpg")}
                className="px-4 py-2 rounded-xl bg-[#121720] border border-[#242C38] hover:border-[#FF6B2C]/50 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download JPG
              </button>
              <button
                type="button"
                disabled={sharingNative}
                onClick={handleNativeShare}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Now
              </button>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#0A66C2]/20 border border-[#0A66C2]/40 text-sky-300 hover:text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                LinkedIn <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={xUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                Post on X <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            </div>
          </div>

          {/* Right: Team Member Details with Profile Links + Share Link & Caption */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#FF6B2C]" /> Achievement Details
                </span>
                {achievement.year && (
                  <span className="font-mono text-[#8B96A5]">{achievement.year}</span>
                )}
              </div>
              <div className="text-sm font-bold text-white">{achievement.title}</div>
              {(achievement.organizer || achievement.position) && (
                <div className="text-xs text-[#8B96A5]">
                  {achievement.position ? (
                    <span className="text-[#FF6B2C] font-semibold">{achievement.position}</span>
                  ) : null}
                  {achievement.position && achievement.organizer ? " • " : ""}
                  {achievement.organizer}
                </div>
              )}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#242C38]">
                <span className="text-[11px] font-mono text-emerald-400 truncate">
                  {canonicalShareUrl}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(canonicalShareUrl);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 1600);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white shrink-0 inline-flex items-center gap-1"
                >
                  {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedLink ? "Copied" : "Copy URL"}
                </button>
              </div>
            </div>

            {/* All Team Members + Profile Links */}
            <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#FF6B2C]" />
                  Team Members &amp; Profile Links ({membersList.length})
                </h3>
              </div>

              {membersList.length === 0 ? (
                <p className="text-xs text-[#8B96A5]">
                  Creative Tanks Engineering Collective
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {membersList.map((m, i) => {
                    const href = resolveMemberHref(m);
                    return (
                      <div
                        key={`${m.name}-${i}`}
                        className="p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={m.avatar || "/images/logo.png"}
                            alt={m.name}
                            className="w-8 h-8 rounded-xl object-cover border border-white/10 shrink-0 bg-slate-800"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                              <span className="truncate">{m.name}</span>
                              {m.isLeader && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                                  Leader
                                </span>
                              )}
                            </div>
                            {m.designation && (
                              <div className="text-[10px] text-[#8B96A5] truncate">
                                {m.designation}
                              </div>
                            )}
                          </div>
                        </div>

                        {href ? (
                          <Link
                            href={href}
                            target="_blank"
                            className="px-2.5 py-1 rounded-lg bg-[#FF6B2C]/15 hover:bg-[#FF6B2C] text-[#FF6B2C] hover:text-white text-[11px] font-bold shrink-0 inline-flex items-center gap-1 transition-colors"
                          >
                            Profile <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-[10px] text-[#64748B] shrink-0">Member</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Ready-to-Post Social Caption */}
            <div className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#FF6B2C]" /> Social Post Caption
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(captionText);
                    setCopiedCaption(true);
                    setTimeout(() => setCopiedCaption(false), 1600);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF6B2C]/15 text-[#FF6B2C] hover:bg-[#FF6B2C] hover:text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                >
                  {copiedCaption ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedCaption ? "Copied!" : "Copy Caption"}
                </button>
              </div>
              <pre className="text-[11px] text-[#94A3B8] whitespace-pre-wrap font-sans max-h-32 overflow-y-auto bg-[#0D1016] p-2.5 rounded-xl border border-[#242C38]">
                {captionText}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CreateShareCardButton({
  achievement,
  label = "Create Share Card",
  className,
}: {
  achievement: SocialAchievementData;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={
          className ||
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF6B2C]/15 hover:bg-[#FF6B2C] border border-[#FF6B2C]/35 text-[#FF6B2C] hover:text-white text-xs font-bold transition-colors"
        }
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>

      <SocialAchievementCardModal
        achievement={achievement}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
