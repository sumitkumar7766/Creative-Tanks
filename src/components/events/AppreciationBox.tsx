"use client";

import React, { useState } from "react";
import { Sparkles, Send, Loader2 } from "lucide-react";

const EMOJI_PRESETS = ["👏", "🔥", "🏆", "🌟", "🚀", "💯", "❤️"];

export interface WorkAppreciationItem {
  id: string;
  emoji: string;
  message?: string;
  byName: string;
  byRole: "admin" | "team_leader";
  createdAt?: string | Date;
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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
    <div className="space-y-2">
      {appreciations.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {appreciations.map((ap) => (
            <div
              key={ap.id}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-[11px]"
            >
              <span className="text-sm leading-none">{ap.emoji}</span>
              <span className="text-amber-200 font-semibold">
                {ap.byName}
                <span className="text-amber-400/80 font-normal">
                  {" "}
                  ({ap.byRole === "admin" ? "Admin" : "Leader"})
                </span>
              </span>
              {ap.message && (
                <span className="text-slate-200">— &ldquo;{ap.message}&rdquo;</span>
              )}
            </div>
          ))}
        </div>
      )}

      {canAppreciate && (
        <div>
          {!open ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-300 transition-colors"
            >
              <Sparkles className="w-3 h-3" /> Appreciate Work
            </button>
          ) : (
            <form
              onSubmit={submit}
              className="p-2.5 rounded-xl bg-[#08090D] border border-amber-500/35 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center gap-1.5">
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
              <div className="flex gap-2">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write appreciation note (e.g. Awesome architecture!)..."
                  maxLength={240}
                  className="flex-1 rounded-lg bg-[#121720] border border-white/10 px-2.5 py-1.5 text-[11px] text-white focus:border-amber-400 outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] inline-flex items-center gap-1 disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  Send
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-2 py-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white text-[11px]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
