"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Send,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
} from "lucide-react";
import { uploadEventAsset } from "@/components/events/event-types";

export default function TeamProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [workedOn, setWorkedOn] = useState("");
  const [progressPercent, setProgressPercent] = useState("25");
  const [hoursWorked, setHoursWorked] = useState("3");
  const [blockers, setBlockers] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [submittingFile, setSubmittingFile] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch(`/api/team/projects/${projectId}`, { cache: "no-store" });
      const d = await r.json();
      if (d.success) setData(d.data);
      else setFeedback({ type: "error", text: d.error || "Failed to load project." });
    } catch {
      setFeedback({ type: "error", text: "Network error while loading project." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [projectId]);

  async function submitDailyReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReport(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/team/daily-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          workedOn,
          progressPercent: Number(progressPercent),
          hoursWorked: Number(hoursWorked),
          blockers,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.error || "Failed to submit daily report." });
        return;
      }
      setWorkedOn("");
      setBlockers("");
      setFeedback({ type: "success", text: "Daily progress report logged." });
      await load();
    } catch {
      setFeedback({ type: "error", text: "Network error while logging daily report." });
    } finally {
      setSubmittingReport(false);
    }
  }

  async function handleFileAssetUpload(file?: File | null) {
    if (!file) return;
    setUploadingAsset(true);
    setFeedback(null);
    try {
      const url = await uploadEventAsset(file, "team", `creative-tanks/projects/${projectId}`);
      setFileUrl(url);
      if (!fileName.trim()) setFileName(file.name);
      setFeedback({ type: "success", text: "File uploaded. Click Share File to attach it." });
    } catch (err: any) {
      setFeedback({ type: "error", text: err?.message || "Upload failed." });
    } finally {
      setUploadingAsset(false);
    }
  }

  async function uploadFile(e: React.FormEvent) {
    e.preventDefault();
    if (!fileName || !fileUrl) return;
    setSubmittingFile(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/team/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, name: fileName, url: fileUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.error || "Failed to attach file." });
        return;
      }
      setFileName("");
      setFileUrl("");
      setFeedback({ type: "success", text: "Deliverable shared with project team." });
      await load();
    } catch {
      setFeedback({ type: "error", text: "Network error while attaching file." });
    } finally {
      setSubmittingFile(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 bg-[#121720] rounded animate-pulse" />
        <div className="h-44 rounded-2xl bg-[#121720] border border-[#242C38] animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Link href="/team/projects" className="text-xs text-[#FF6B2C] flex items-center gap-1 font-bold">
          <ArrowLeft className="w-4 h-4" /> Back to My Projects
        </Link>
        <div className="p-8 rounded-2xl bg-[#121720] border border-red-500/30 text-sm text-red-300">
          {feedback?.text || "Project not found."}
        </div>
      </div>
    );
  }

  const { project, milestones = [], tasks = [], reports = [], files = [] } = data;

  return (
    <div className="space-y-6">
      <Link href="/team/projects" className="text-xs text-[#FF6B2C] flex items-center gap-1 font-bold">
        <ArrowLeft className="w-4 h-4" /> Back to My Projects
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

      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-black text-white">{project.title}</h1>
            <p className="text-xs text-[#8B96A5]">
              {project.status} • {project.progressBasis || "Weighted completion"}
            </p>
          </div>
          <div className="text-3xl font-black text-[#FF6B2C]">{project.calculatedProgress ?? 0}%</div>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#1C2330] overflow-hidden">
          <div className="h-full bg-[#FF6B2C]" style={{ width: `${project.calculatedProgress ?? 0}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={submitDailyReport} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="font-bold text-sm text-white">Log Daily Progress Report</h2>
          <textarea
            required
            rows={3}
            placeholder="What did you complete or work on today?"
            value={workedOn}
            onChange={(e) => setWorkedOn(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#8B96A5]">Progress %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={progressPercent}
                onChange={(e) => setProgressPercent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#8B96A5]">Hours Worked</label>
              <input
                type="number"
                min={0.5}
                step="0.5"
                value={hoursWorked}
                onChange={(e) => setHoursWorked(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
              />
            </div>
          </div>
          <input
            placeholder="Any blockers or pending approvals? (optional)"
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
          />
          <button
            type="submit"
            disabled={submittingReport}
            className="px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF7F47] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5"
          >
            {submittingReport ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            {submittingReport ? "Logging..." : "Submit Report"}
          </button>
        </form>

        <form onSubmit={uploadFile} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="font-bold text-sm text-white">Upload Deliverable / File</h2>
          <input
            required
            placeholder="Deliverable name (e.g., API Architecture v1)"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
          />
          <div className="flex gap-2">
            <input
              required
              placeholder="Cloudinary / GitHub / Figma URL"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs text-white"
            />
            <label className="px-3 py-2 rounded-xl bg-[#1A2130] border border-[#242C38] hover:border-[#FF6B2C]/50 text-xs font-bold text-white cursor-pointer flex items-center gap-1 shrink-0">
              {uploadingAsset ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B2C]" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" />
              )}
              <span>{uploadingAsset ? "..." : "Upload"}</span>
              <input
                type="file"
                className="hidden"
                disabled={uploadingAsset}
                onChange={(e) => handleFileAssetUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={submittingFile || uploadingAsset}
            className="px-4 py-2 rounded-xl bg-[#1C2330] border border-[#242C38] hover:border-[#FF6B2C]/50 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5"
          >
            {submittingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" />}
            {submittingFile ? "Sharing..." : "Share File"}
          </button>
        </form>
      </div>

      {/* Milestones, Tasks, Files */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-sm font-black text-white">Milestones ({milestones.length})</h2>
          {milestones.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No milestones defined yet.</p>
          ) : (
            <div className="space-y-2">
              {milestones.map((m: any) => (
                <div key={m._id} className="p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs flex justify-between gap-2">
                  <span className="text-white">{m.title}</span>
                  <span className="text-[#FF6B2C] font-bold shrink-0">{m.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-sm font-black text-white">Project Tasks ({tasks.length})</h2>
          {tasks.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No tasks created yet.</p>
          ) : (
            <div className="space-y-2">
              {tasks.map((t: any) => (
                <Link
                  key={t._id}
                  href={`/team/tasks/${t._id}`}
                  className="p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/40 text-xs flex justify-between gap-2"
                >
                  <span className="text-white truncate">{t.title}</span>
                  <span className="text-[#FF6B2C] font-bold shrink-0">{t.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-sm font-black text-white">Project Files ({files.length})</h2>
          {files.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">No deliverables shared yet.</p>
          ) : (
            <div className="space-y-2">
              {files.map((f: any) => (
                <a
                  key={f._id}
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] hover:border-[#FF6B2C]/40 text-xs flex items-center justify-between gap-2"
                >
                  <span className="flex items-center gap-1.5 text-white truncate">
                    <FileText className="w-3.5 h-3.5 text-[#FF6B2C] shrink-0" />
                    <span className="truncate">{f.name}</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8B96A5] shrink-0" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Reports */}
      <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <h2 className="text-sm font-black text-white">Daily Work Logs ({reports.length})</h2>
        {reports.length === 0 ? (
          <p className="text-xs text-[#8B96A5]">No daily work logs submitted yet.</p>
        ) : (
          <div className="space-y-2">
            {reports.map((r: any) => (
              <div key={r._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs flex justify-between gap-4">
                <div>
                  <div className="font-bold text-white">
                    {r.memberName} • {new Date(r.date).toLocaleDateString()}
                    {r.hoursWorked ? ` • ${r.hoursWorked}h` : ""}
                  </div>
                  <p className="text-[#8B96A5] mt-0.5">{r.workedOn}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold self-start capitalize shrink-0">
                  {r.reviewStatus}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
