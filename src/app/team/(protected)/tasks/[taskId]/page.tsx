"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle, Loader2, Send } from "lucide-react";

const TEAM_ALLOWED_STATUSES = ["To Do", "In Progress", "Under Review", "Blocked"] as const;

export default function TeamTaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progressDraft, setProgressDraft] = useState<number>(0);
  const [hoursDraft, setHoursDraft] = useState<string>("");
  const [blockerReason, setBlockerReason] = useState<string>("");
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch(`/api/team/tasks/${taskId}`, { cache: "no-store" });
      const d = await r.json();
      if (d.success) {
        setTask(d.data);
        setProgressDraft(d.data.progress ?? 0);
        setHoursDraft(d.data.actualHours ? String(d.data.actualHours) : "");
        setBlockerReason(d.data.blockerReason || "");
      } else {
        setFeedback({ type: "error", text: d.error || "Failed to load task." });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while loading task." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [taskId]);

  async function updateTask(payload: any, successMsg?: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/team/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.error || "Update failed." });
        return;
      }
      setTask(json.data);
      setProgressDraft(json.data.progress ?? 0);
      if (successMsg) setFeedback({ type: "success", text: successMsg });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving update." });
    } finally {
      setSaving(false);
    }
  }

  async function toggleChecklist(idx: number) {
    const updated = [...(task.checklist || [])];
    updated[idx] = { ...updated[idx], completed: !updated[idx].completed };
    await updateTask({ checklist: updated });
  }

  async function postComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    await updateTask({ comment: comment.trim() }, "Comment added.");
    setComment("");
  }

  if (loading) {
    return (
      <div className="max-w-4xl space-y-4">
        <div className="h-6 w-32 bg-[#121720] rounded animate-pulse" />
        <div className="h-64 bg-[#121720] border border-[#242C38] rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="max-w-4xl space-y-4">
        <Link href="/team/tasks" className="text-xs text-[#FF6B2C] flex items-center gap-1 font-bold">
          <ArrowLeft className="w-4 h-4" /> Back to My Tasks
        </Link>
        <div className="p-8 rounded-2xl bg-[#121720] border border-red-500/30 text-sm text-red-300">
          {feedback?.text || "Task not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <Link href="/team/tasks" className="text-xs text-[#FF6B2C] flex items-center gap-1 font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to My Tasks
      </Link>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            {feedback.text}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold">
            Dismiss
          </button>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-5">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-black text-white">{task.title}</h1>
            <p className="text-xs text-[#8B96A5]">
              {task.projectTitle || "Agency Project"} • {task.priority} Priority
              {task.dueDate ? ` • Due ${new Date(task.dueDate).toLocaleDateString()}` : ""}
            </p>
          </div>
          <select
            disabled={saving}
            value={task.status}
            onChange={(e) => updateTask({ status: e.target.value }, `Status set to ${e.target.value}`)}
            className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-bold text-white"
          >
            {TEAM_ALLOWED_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <p className="text-sm text-[#C4CCD6] whitespace-pre-wrap">
          {task.description || "No task description provided."}
        </p>

        {/* Progress Slider + Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#242C38]">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#8B96A5]">Progress</span>
              <span className="font-bold text-[#FF6B2C]">{progressDraft}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progressDraft}
              onChange={(e) => setProgressDraft(Number(e.target.value))}
              onMouseUp={() => {
                if (progressDraft !== task.progress) {
                  updateTask({ progress: progressDraft }, `Progress saved (${progressDraft}%)`);
                }
              }}
              onTouchEnd={() => {
                if (progressDraft !== task.progress) {
                  updateTask({ progress: progressDraft }, `Progress saved (${progressDraft}%)`);
                }
              }}
              className="w-full accent-[#FF6B2C]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-[#8B96A5]">Actual Hours Spent</label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                step="0.5"
                placeholder="e.g. 3.5"
                value={hoursDraft}
                onChange={(e) => setHoursDraft(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  updateTask({ actualHours: Number(hoursDraft) || 0 }, "Hours logged.")
                }
                className="px-3 py-1.5 rounded-xl bg-[#1A2130] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white"
              >
                Save Hours
              </button>
            </div>
          </div>
        </div>

        {/* Blocker Note */}
        <div className="space-y-2 pt-2 border-t border-[#242C38]">
          <label className="block text-xs text-[#8B96A5]">
            Blocker Reason / Escalation Note (optional)
          </label>
          <div className="flex gap-2">
            <input
              placeholder="Describe any dependency or blocker..."
              value={blockerReason}
              onChange={(e) => setBlockerReason(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
            />
            <button
              type="button"
              disabled={saving}
              onClick={() => updateTask({ blockerReason }, "Blocker note saved.")}
              className="px-3.5 py-2 rounded-xl bg-[#1A2130] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white"
            >
              Save Note
            </button>
          </div>
        </div>

        {/* Checklist */}
        {Array.isArray(task.checklist) && task.checklist.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#242C38]">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5]">
              Checklist ({task.checklist.filter((c: any) => c.completed).length}/{task.checklist.length})
            </h2>
            <div className="space-y-1.5">
              {task.checklist.map((item: any, idx: number) => (
                <label
                  key={item.id || idx}
                  className="flex items-center gap-2.5 text-sm cursor-pointer p-2 rounded-xl bg-[#0D1016] border border-[#242C38]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(item.completed)}
                    onChange={() => toggleChecklist(idx)}
                    className="accent-[#FF6B2C]"
                  />
                  <span className={item.completed ? "line-through text-[#64748B]" : "text-white"}>
                    {item.text}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
        <h2 className="font-bold text-sm text-white">Task Discussion ({(task.comments || []).length})</h2>
        <form onSubmit={postComment} className="flex gap-2">
          <input
            placeholder="Write an update or question..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
          />
          <button
            type="submit"
            disabled={saving || !comment.trim()}
            className="px-4 py-2 rounded-xl bg-[#FF6B2C] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Send
          </button>
        </form>

        {(task.comments || []).length === 0 ? (
          <p className="text-xs text-[#8B96A5]">No comments yet.</p>
        ) : (
          <div className="space-y-2">
            {task.comments.map((c: any, idx: number) => (
              <div key={idx} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">
                    {c.authorName}{" "}
                    <span className="text-[10px] text-[#FF6B2C] uppercase">({c.authorRole})</span>
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                  </span>
                </div>
                <p className="text-[#CBD5E1]">{c.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
