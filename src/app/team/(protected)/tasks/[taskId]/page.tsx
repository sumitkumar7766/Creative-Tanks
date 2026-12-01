"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TeamTaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const [task, setTask] = useState<any>(null);
  const [comment, setComment] = useState("");
  const [blockerReason, setBlockerReason] = useState("");

  const load = useCallback(() => {
    fetch(`/api/team/tasks/${taskId}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) {
          setTask(j.data);
          setBlockerReason(j.data.blockerReason || "");
        }
      });
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const updateTask = async (payload: Record<string, any>) => {
    await fetch(`/api/team/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    load();
  };

  if (!task) return <div className="p-6 text-xs text-[#8B96A5]">Loading task...</div>;

  return (
    <div className="max-w-3xl space-y-5">
      <Link href="/team/tasks" className="inline-flex items-center gap-1.5 text-xs text-[#8B96A5] hover:text-white">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to My Tasks
      </Link>

      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <div className="text-xs text-[#FF6B2C] font-bold">{task.projectTitle} • {task.priority}</div>
            <h1 className="text-xl font-black mt-0.5">{task.title}</h1>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] text-xs font-bold self-start">
            {task.status} ({task.progress}%)
          </span>
        </div>

        <p className="text-xs text-[#8B96A5] leading-relaxed">{task.description}</p>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button onClick={() => updateTask({ status: "In Progress", progress: Math.max(task.progress, 25) })} className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
            Start / In Progress
          </button>
          <button onClick={() => updateTask({ status: "Under Review", progress: 90 })} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
            Submit for Review
          </button>
          <button onClick={() => updateTask({ status: "Blocked", blockerReason })} className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold">
            Mark Blocked
          </button>
        </div>

        {/* Progress Slider & Blocker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#242C38]">
          <div>
            <label className="block text-xs text-[#8B96A5] mb-1">Update Progress: {task.progress}%</label>
            <input
              type="range"
              min={0}
              max={100}
              value={task.progress || 0}
              onChange={(e) => updateTask({ progress: Number(e.target.value) })}
              className="w-full accent-[#FF6B2C]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#8B96A5] mb-1">Blocker Explanation</label>
            <input
              value={blockerReason}
              onChange={(e) => setBlockerReason(e.target.value)}
              placeholder="Reason if blocked..."
              className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
            />
          </div>
        </div>
      </div>

      {/* Comments */}
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <h2 className="text-sm font-bold">Internal Work Log & Comments</h2>
        <div className="space-y-2">
          {(task.comments || []).map((c: any, idx: number) => (
            <div key={idx} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs">
              <div className="font-bold text-[#FF6B2C]">{c.authorName} ({c.authorRole})</div>
              <div className="text-white mt-0.5">{c.message}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add internal work note..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />
          <button
            onClick={() => {
              if (!comment.trim()) return;
              updateTask({ comment: comment.trim() });
              setComment("");
            }}
            className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
}
