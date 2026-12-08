"use client";

import React, { useState } from "react";
import { Sparkles, Send, Loader2, MessageSquareHeart, ChevronDown, ChevronUp } from "lucide-react";

const EMOJI_PRESETS = ["👏", "🔥", "🏆", "🌟", "🚀", "💯", "❤️"];

export interface WorkAppreciationItem {
  id: string;
  emoji: string;
  message?: string;
  byName: string;
  byRole: "admin" | "team_leader";
  createdAt?: string | Date;
}

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function AppreciationCard({ ap }: { ap: WorkAppreciationItem }) {
  const [expanded, setExpanded] = useState(false);
  const msg = (ap.message || "").trim();
  const isLong = msg.length > 220;
  const displayMsg = isLong && !expanded ? `${msg.slice(0, 220).trimEnd()}...` : msg;

  const dateLabel = ap.createdAt
    ? new Date(ap.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      })
    : "";

  return (
    <div className="w-full rounded-2xl bg-gradient-to-br from-amber-500/10 via-[#121720] to-[#0D1016] border border-amber-500/30 p-3.5 space-y-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/35 flex items-center justify-center text-base shrink-0">
            {ap.emoji}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-white truncate">{ap.byName}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold">
                {ap.byRole === "admin" ? "Admin" : "Team Leader"}
              </span>
            </div>
            {dateLabel && (
              <div className="text-[10px] text-slate-400 mt-0.5">Appreciated · {dateLabel}</div>
            )}
          </div>
        </div>
      </div>

      {msg && (
        <div className="space-y-1.5 pl-0.5">
          <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
            {renderFormattedText(displayMsg)}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200"
            >
              {expanded ? (
                <>
                  Show less <ChevronUp className="w-3 h-3" />
                </>
              ) : (
                <>
                  Read full feedback <ChevronDown className="w-3 h-3" />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function AppreciationBox({
  appreciations = [],
  canAppreciate,
  onSend,
}: {
  appreciations?: WorkAppreciationItem[];
  canAppreciate: boolean;
  onSend: (emoji: string, message: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [selectedEmoji, setSelectedEmoji] = useState("👏");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const wordCount = message.trim() ? message.trim().split(/\s+/).length : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (wordCount > 1000) return;
    setSending(true);
    try {
      await onSend(selectedEmoji, message.trim());
      setMessage("");
      setOpen(false);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-2.5">
      {appreciations.length > 0 ? (
        <div className="space-y-2">
          {appreciations.map((ap) => (
            <AppreciationCard key={ap.id} ap={ap} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0D1016]/85 border border-dashed border-white/10 px-3.5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <MessageSquareHeart className="w-4 h-4 text-slate-400" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-200">
                {canAppreciate ? "No appreciation added yet" : "Awaiting leader feedback"}
              </div>
              <div className="text-[11px] text-slate-400">
                {canAppreciate
                  ? "Recognize this work with an emoji reaction and feedback note."
                  : "Admin or Team Leader appreciation will appear here once reviewed."}
              </div>
            </div>
          </div>

          {canAppreciate && !open && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-3 py-1.5 text-[11px] font-bold text-amber-300 transition-colors shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" /> Appreciate Work
            </button>
          )}
        </div>
      )}

      {canAppreciate && appreciations.length > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-3 py-1.5 text-[11px] font-bold text-amber-300 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" /> Add Another Appreciation
        </button>
      )}

      {canAppreciate && open && (
        <form
          onSubmit={submit}
          className="p-3.5 rounded-2xl bg-[#08090D] border border-amber-500/35 space-y-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Select Reaction &amp; Write Note
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {EMOJI_PRESETS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setSelectedEmoji(em)}
                  className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border transition ${
                    selectedEmoji === em
                      ? "bg-amber-500/25 border-amber-400 scale-110"
                      : "bg-[#121720] border-white/10 hover:border-white/30"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <textarea
              rows={3}
              value={message}
              onChange={(e) => {
                const val = e.target.value;
                const words = val.trim() ? val.trim().split(/\s+/) : [];
                if (words.length <= 1000) {
                  setMessage(val);
                }
              }}
              placeholder="Write your appreciation message (up to 1000 words)..."
              className="w-full rounded-xl bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white focus:border-amber-400 outline-none resize-y"
            />
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[10px] ${wordCount > 1000 ? "text-rose-400" : "text-slate-400"}`}>
                {wordCount} / 1000 words
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={sending || wordCount > 1000}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] inline-flex items-center gap-1 disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  Send Appreciation
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white text-[11px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
