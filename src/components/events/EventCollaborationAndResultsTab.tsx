"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Megaphone,
  Video,
  History,
  Trophy,
  Pin,
  Send,
  CheckCircle2,
  ShieldCheck,
  Archive,
  RotateCcw,
  Upload,
} from "lucide-react";
import { WorkspaceMode, fmtDate, uploadEventAsset } from "./event-types";

export function EventCollaborationTab({
  kindFilter,
  mode,
  eventId,
  collaborations,
  myMembership,
  onReload,
  onFeedback,
}: {
  kindFilter: "discussions" | "meetings" | "activity";
  mode: WorkspaceMode;
  eventId: string;
  collaborations: any[];
  myMembership?: any;
  onReload: () => Promise<void>;
  onFeedback: (msg: string, isErr?: boolean) => void;
}) {
  const [kind, setKind] = useState<"discussion" | "announcement" | "meeting">(
    kindFilter === "meetings" ? "meeting" : "discussion"
  );
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [visibility, setVisibility] = useState<"team" | "internal_admin">("team");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [decisionsText, setDecisionsText] = useState("");
  const [searchLog, setSearchLog] = useState("");

  const endpoint =
    mode === "admin"
      ? `/api/admin/events/${eventId}/collaborate`
      : `/api/team/events/${eventId}/collaborate`;

  const canAnnounce =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    Boolean(myMembership?.permissions?.canPostAnnouncements);

  async function submitPost(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: kindFilter === "meetings" ? "meeting" : kind,
        title,
        message,
        visibility: mode === "admin" ? visibility : "team",
        meetingDate: meetingDate || undefined,
        meetingLink: meetingLink || undefined,
        decisions: decisionsText.split("\n").map((s) => s.trim()).filter(Boolean),
      }),
    });
    const j = await res.json();
    if (!res.ok || !j.success) {
      onFeedback(j.error || "Failed to post", true);
      return;
    }
    onFeedback("Posted to event stream!");
    setTitle("");
    setMessage("");
    setDecisionsText("");
    await onReload();
  }

  if (kindFilter === "activity") {
    const logs = collaborations
      .filter((c) => c.kind === "activity")
      .filter((c) =>
        searchLog ? `${c.actorName || c.authorName} ${c.message}`.toLowerCase().includes(searchLog.toLowerCase()) : true
      );
    return (
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#FF6B2C]" /> Chronological Activity &amp; Audit Log
          </h3>
          <input
            value={searchLog}
            onChange={(e) => setSearchLog(e.target.value)}
            placeholder="Search event activity..."
            className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-1.5 text-xs text-white"
          />
        </div>
        <div className="space-y-2 max-h-[520px] overflow-y-auto">
          {logs.map((l) => (
            <div key={l._id} className="rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-xs flex items-start justify-between gap-3">
              <div>
                <span className="font-semibold text-[#FF6B2C]">{l.authorName}</span>{" "}
                <span className="text-slate-300">{l.message}</span>
              </div>
              <span className="text-[10px] text-slate-500 shrink-0">
                {new Date(l.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const items = collaborations.filter((c) =>
    kindFilter === "meetings"
      ? c.kind === "meeting"
      : c.kind === "discussion" || c.kind === "announcement"
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={submitPost}
        className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-3 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            {kindFilter === "meetings" ? (
              <>
                <Video className="w-4 h-4 text-[#FF6B2C]" /> Schedule Meeting &amp; Log Decisions
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4 text-[#FF6B2C]" /> Team Discussion &amp; Announcements
              </>
            )}
          </div>
          {kindFilter === "discussions" && (
            <div className="flex items-center gap-2">
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as any)}
                className="rounded-lg bg-[#08090D] border border-white/10 px-2.5 py-1 text-white"
              >
                <option value="discussion">Discussion</option>
                {canAnnounce && <option value="announcement">Announcement</option>}
              </select>
              {mode === "admin" && (
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as any)}
                  className="rounded-lg bg-[#08090D] border border-white/10 px-2.5 py-1 text-white"
                >
                  <option value="team">Team Visible</option>
                  <option value="internal_admin">Internal Admin Note</option>
                </select>
              )}
            </div>
          )}
        </div>

        {kindFilter === "meetings" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Meeting Topic *"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="Google Meet / Zoom Link"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
          </div>
        )}

        <textarea
          required
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            kindFilter === "meetings"
              ? "Meeting agenda, notes, and discussion summary..."
              : "Write a message (use @name to mention)..."
          }
          className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
        />

        {kindFilter === "meetings" && (
          <textarea
            rows={2}
            value={decisionsText}
            onChange={(e) => setDecisionsText(e.target.value)}
            placeholder="Decisions made (one per line)..."
            className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
          />
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
          >
            <Send className="w-3.5 h-3.5" /> Post
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item._id}
            className={`rounded-2xl border p-4 space-y-2 ${
              item.kind === "announcement"
                ? "border-[#FF6B2C]/40 bg-[#FF6B2C]/10"
                : item.visibility === "internal_admin"
                ? "border-amber-500/35 bg-amber-500/10"
                : "border-white/10 bg-[#121720]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                {item.kind === "announcement" && <Megaphone className="w-3.5 h-3.5 text-[#FF6B2C]" />}
                <span className="font-bold text-white">{item.authorName}</span>
                <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-white/5 text-slate-300">
                  {item.kind}
                </span>
                {item.visibility === "internal_admin" && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    Admin Internal
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span>{new Date(item.createdAt).toLocaleString()}</span>
                {mode === "admin" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/events/${eventId}/collaborate`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ itemId: item._id, isPinned: !item.isPinned }),
                      });
                      await onReload();
                    }}
                    className={item.isPinned ? "text-[#FF6B2C]" : "text-slate-400"}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            {item.title && <div className="text-sm font-bold text-white">{item.title}</div>}
            <p className="text-xs text-slate-200 whitespace-pre-line">{item.message}</p>
            {item.decisions?.length > 0 && (
              <div className="pt-2 border-t border-white/10 text-[11px] text-emerald-300 space-y-1">
                {item.decisions.map((d: string, i: number) => (
                  <div key={i}>✓ {d}</div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventResultsAndSettingsTab({
  tab,
  mode,
  event,
  eventId,
  memberships,
  myMembership,
  onReload,
  onPatchEvent,
  onFeedback,
}: {
  tab: "results" | "settings";
  mode: WorkspaceMode;
  event: any;
  eventId: string;
  memberships: any[];
  myMembership?: any;
  onReload: () => Promise<void>;
  onPatchEvent: (payload: Record<string, any>) => Promise<void>;
  onFeedback: (msg: string, isErr?: boolean) => void;
}) {
  const [resForm, setResForm] = useState({
    resultStatus: event.resultSummary?.resultStatus || "Winner",
    rank: event.resultSummary?.rank || "",
    prizeMoney: event.resultSummary?.prizeMoney || "",
    awardCategory: event.resultSummary?.awardCategory || "",
    certificateUrl: event.resultSummary?.certificateUrl || "",
    resultAnnouncementUrl: event.resultSummary?.resultAnnouncementUrl || "",
    juryFeedback: event.resultSummary?.juryFeedback || "",
    verified: event.resultSummary?.verified ?? true,
    publishToPortfolio: true,
    markEventCompleted: true,
  });

  const [myProof, setMyProof] = useState({
    individualAward: myMembership?.individualAward || "",
    individualCertificateUrl: myMembership?.individualCertificateUrl || "",
    individualProofUrl: myMembership?.individualProofUrl || "",
  });

  if (tab === "settings" && mode === "admin") {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-5 text-xs">
        <h3 className="text-sm font-bold text-white">Event Permissions &amp; Archive Controls</h3>
        <div className="space-y-3 text-slate-200">
          {[
            { key: "allowMemberTaskCreation", label: "Allow authorized members to create tasks inside this event" },
            { key: "allowPeerTaskAssignment", label: "Allow members with permission to assign tasks to peers in this event" },
            { key: "allowMemberDocUpload", label: "Allow members to upload documents & research" },
            { key: "requireTaskReview", label: "Require reviewer approval before member tasks become Completed" },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(event.permissionsConfig?.[opt.key])}
                onChange={(e) =>
                  onPatchEvent({
                    permissionsConfig: {
                      ...(event.permissionsConfig || {}),
                      [opt.key]: e.target.checked,
                    },
                  })
                }
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-white">Archive Management</div>
            <div className="text-slate-400">
              Archived events remain readable in Event Archive with all history intact.
            </div>
          </div>
          {event.isArchived ? (
            <button
              type="button"
              onClick={() => onPatchEvent({ isArchived: false })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restore from Archive
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onPatchEvent({ isArchived: true })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 px-4 py-2 text-xs font-bold text-amber-300"
            >
              <Archive className="w-3.5 h-3.5" /> Archive Event
            </button>
          )}
        </div>
      </div>
    );
  }

  // Results & Achievements Tab
  return (
    <div className="space-y-6 text-xs">
      {mode === "team" && (
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" /> My Participation, Certificate &amp; Shareable Card
            </h3>
            {myMembership?.shareableCardSlug && (
              <Link
                href={`/achievements/cards/${myMembership.shareableCardSlug}`}
                target="_blank"
                className="px-3 py-1.5 rounded-lg bg-[#FF6B2C] text-white font-bold"
              >
                Open Achievement Card
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              value={myProof.individualAward}
              onChange={(e) => setMyProof({ ...myProof, individualAward: e.target.value })}
              placeholder="Role / Award (e.g. Finalist Lead)"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={myProof.individualCertificateUrl}
              onChange={(e) => setMyProof({ ...myProof, individualCertificateUrl: e.target.value })}
              placeholder="Certificate URL"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={myProof.individualProofUrl}
              onChange={(e) => setMyProof({ ...myProof, individualProofUrl: e.target.value })}
              placeholder="Official Proof Link"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-white">
              <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" /> Upload Certificate File
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = await uploadEventAsset(f, "team", "creative-tanks/certificates");
                  setMyProof({ ...myProof, individualCertificateUrl: url });
                }}
              />
            </label>
            <button
              type="button"
              onClick={async () => {
                const res = await fetch(`/api/team/events/${eventId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ submitAchievementProof: true, ...myProof }),
                });
                const j = await res.json();
                if (j.success) {
                  onFeedback("Submitted for Admin verification!");
                  await onReload();
                } else {
                  onFeedback(j.error || "Submission failed", true);
                }
              }}
              className="rounded-xl bg-[#FF6B2C] px-4 py-2 font-bold text-white"
            >
              Submit Proof for Admin Verification
            </button>
          </div>
        </div>
      )}

      {mode === "admin" && (
        <div className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" /> Event Result &amp; Verified Achievement Publisher
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={resForm.resultStatus}
              onChange={(e) => setResForm({ ...resForm, resultStatus: e.target.value })}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              <option value="Pending">Pending</option>
              <option value="Winner">Winner</option>
              <option value="First Place">First Place</option>
              <option value="Second Place">Second Place</option>
              <option value="Third Place">Third Place</option>
              <option value="Runner-up">Runner-up</option>
              <option value="Finalist">Finalist</option>
              <option value="Participant">Participant</option>
            </select>
            <input
              value={resForm.rank}
              onChange={(e) => setResForm({ ...resForm, rank: e.target.value })}
              placeholder="Rank / Position (e.g. 1st / Top 5)"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={resForm.prizeMoney}
              onChange={(e) => setResForm({ ...resForm, prizeMoney: e.target.value })}
              placeholder="Prize Money (e.g. ₹1,00,000)"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={resForm.certificateUrl}
              onChange={(e) => setResForm({ ...resForm, certificateUrl: e.target.value })}
              placeholder="Winning Certificate URL"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <input
              value={resForm.resultAnnouncementUrl}
              onChange={(e) => setResForm({ ...resForm, resultAnnouncementUrl: e.target.value })}
              placeholder="Result Announcement Link"
              className="md:col-span-2 rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
          </div>
          <textarea
            rows={2}
            value={resForm.juryFeedback}
            onChange={(e) => setResForm({ ...resForm, juryFeedback: e.target.value })}
            placeholder="Jury feedback & highlights..."
            className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-4 text-slate-300">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={resForm.verified}
                  onChange={(e) => setResForm({ ...resForm, verified: e.target.checked })}
                />
                Verify Results &amp; Generate Member Achievement Cards
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={resForm.publishToPortfolio}
                  onChange={(e) => setResForm({ ...resForm, publishToPortfolio: e.target.checked })}
                />
                Publish to Public Achievements
              </label>
            </div>
            <button
              type="button"
              onClick={async () => {
                const res = await fetch(`/api/admin/events/${eventId}/results`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(resForm),
                });
                const j = await res.json();
                if (j.success) {
                  onFeedback("Results saved, verified, and cards generated!");
                  await onReload();
                } else {
                  onFeedback(j.error || "Failed", true);
                }
              }}
              className="rounded-xl bg-emerald-500 px-4 py-2 font-bold text-white"
            >
              Verify &amp; Publish Event Result
            </button>
          </div>
        </div>
      )}

      {/* Participant Achievement & Card Verification Table */}
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">Participant Results &amp; Certificates</h3>
        {memberships
          .filter((m) => m.status !== "Removed")
          .map((m) => (
            <div
              key={m._id}
              className="rounded-xl bg-[#08090D] border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-white">{m.memberName} · <span className="text-[#FF6B2C]">{m.role}</span></div>
                <div className="text-[11px] text-slate-400">
                  Status: {m.achievementVerificationStatus || "none"}
                  {m.individualAward ? ` · Award: ${m.individualAward}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {m.shareableCardSlug && (
                  <Link
                    href={`/achievements/cards/${m.shareableCardSlug}`}
                    target="_blank"
                    className="px-2.5 py-1 rounded bg-white/10 text-white"
                  >
                    Shareable Card
                  </Link>
                )}
                {mode === "admin" && m.achievementVerificationStatus !== "verified" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/events/${eventId}/results`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ membershipId: m._id, decision: "verify" }),
                      });
                      onFeedback(`Verified ${m.memberName}`);
                      await onReload();
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3 h-3" /> Verify &amp; Sync Profile
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
