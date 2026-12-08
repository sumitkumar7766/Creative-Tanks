"use client";

import React, { useState } from "react";
import {
  Upload,
  FileText,
  ExternalLink,
  Trash2,
  FolderGit2,
  CheckSquare,
  Save,
  Lock,
  Loader2,
  Eye,
  Download,
} from "lucide-react";
import DocumentViewerModal, {
  buildPlatformFileUrl,
} from "@/components/shared/DocumentViewerModal";
import AppreciationBox from "./AppreciationBox";
import {
  EVENT_DOC_CATEGORIES,
  PROJECT_DEV_STAGES,
  REGISTRATION_STATUSES,
  WorkspaceMode,
  fmtDate,
  uploadEventAsset,
} from "./event-types";

export function EventDocumentsTab({
  mode,
  event,
  eventId,
  documents,
  myMembership,
  onReload,
  onFeedback,
}: {
  mode: WorkspaceMode;
  event: any;
  eventId: string;
  documents: any[];
  myMembership?: any;
  onReload: () => Promise<void>;
  onFeedback: (msg: string, isErr?: boolean) => void;
}) {
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [category, setCategory] = useState<string>("PPT");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"team" | "coordinators_only" | "admin_only">("team");
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string } | null>(null);

  const canUpload =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    (event.permissionsConfig?.allowMemberDocUpload && myMembership?.permissions?.canUploadDocs);

  const endpoint =
    mode === "admin"
      ? `/api/admin/events/${eventId}/documents`
      : `/api/team/events/${eventId}/documents`;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadEventAsset(file, mode, "creative-tanks/event-documents");
      setFileUrl(url);
      if (!fileName) setFileName(file.name);
      onFeedback("File uploaded cleanly!");
    } catch (err: any) {
      onFeedback(err.message || "Upload failed", true);
    } finally {
      setUploading(false);
    }
  }

  async function submitDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!fileName || !fileUrl) return;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName, fileUrl, category, description, visibility }),
    });
    const j = await res.json();
    if (!res.ok || !j.success) {
      onFeedback(j.error || "Failed to save document", true);
      return;
    }
    onFeedback("Document added to event vault!");
    setFileName("");
    setFileUrl("");
    setDescription("");
    await onReload();
  }

  const canAppreciate =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator);

  async function appreciateDoc(documentId: string, emoji: string, message: string) {
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId, appreciation: { emoji, message } }),
    });
    const j = await res.json();
    if (!res.ok || !j.success) {
      onFeedback(j.error || "Failed to send appreciation", true);
      return;
    }
    onFeedback(`Sent ${emoji} appreciation!`);
    await onReload();
  }

  return (
    <div className="space-y-6">
      {canUpload && (
        <form
          onSubmit={submitDoc}
          className="rounded-2xl border border-white/10 bg-[#121720] p-5 space-y-4 text-xs"
        >
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#FF6B2C]" /> Upload Event Document or Resource
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Document Title / File Name *"
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              {EVENT_DOC_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as any)}
              className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            >
              <option value="team">Visible to Event Team</option>
              <option value="coordinators_only">Coordinators &amp; Leaders Only</option>
              {mode === "admin" && <option value="admin_only">Admin Only (Sensitive)</option>}
            </select>
            <input
              required
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="File URL (or upload below) *"
              className="md:col-span-2 rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <label className="cursor-pointer rounded-xl bg-white/10 hover:bg-white/15 px-3 py-2 text-center font-semibold text-white inline-flex items-center justify-center gap-1.5">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" />}
              Upload File (Cloudinary)
              <input type="file" onChange={handleFileSelect} className="hidden" />
            </label>
          </div>
          <div className="flex justify-between items-center gap-3">
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short notes or version summary..."
              className="flex-1 rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
            >
              Save Document
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <div
            key={doc._id}
            className="rounded-2xl border border-white/10 bg-[#121720] p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#FF6B2C] shrink-0" />
                  <span className="text-sm font-bold text-white">{doc.fileName}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300">
                    v{doc.version || 1}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {doc.category} · By {doc.uploadedByName} · {fmtDate(doc.createdAt)}
                </div>
                {doc.description && <p className="text-xs text-slate-300 mt-1.5">{doc.description}</p>}
              </div>
              {doc.isSensitive && <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
            </div>

            <AppreciationBox
              appreciations={doc.appreciations || []}
              canAppreciate={canAppreciate}
              onSend={(emoji, message) => appreciateDoc(doc._id, emoji, message)}
            />

            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewDoc({ title: doc.fileName, url: doc.fileUrl })}
                  className="inline-flex items-center gap-1 text-[#FF6B2C] hover:underline font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </button>
                <a
                  href={buildPlatformFileUrl(doc.fileUrl, doc.fileName, true)}
                  download={doc.fileName}
                  className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 uppercase">{doc.visibility}</span>
                {mode === "admin" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/events/${eventId}/documents?documentId=${doc._id}`, {
                        method: "DELETE",
                      });
                      await onReload();
                    }}
                    className="text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <DocumentViewerModal
        open={Boolean(previewDoc)}
        title={previewDoc?.title || "Document"}
        fileUrl={previewDoc?.url || ""}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
}

export function EventProjectAndSubmissionsTab({
  tab,
  mode,
  event,
  myMembership,
  availableProjects,
  onSaveProject,
  onSaveRegistration,
}: {
  tab: "project" | "submissions";
  mode: WorkspaceMode;
  event: any;
  myMembership?: any;
  availableProjects: any[];
  onSaveProject: (payload: Record<string, any>) => Promise<void>;
  onSaveRegistration: (payload: Record<string, any>) => Promise<void>;
}) {
  const [proj, setProj] = useState({
    linkedProjectId: event.projectLink?.linkedProjectId || "",
    projectName: event.projectLink?.projectName || "",
    description: event.projectLink?.description || "",
    problemStatement: event.projectLink?.problemStatement || "",
    solution: event.projectLink?.solution || "",
    techStackText: (event.projectLink?.techStack || []).join(", "),
    githubUrl: event.projectLink?.githubUrl || "",
    liveDemoUrl: event.projectLink?.liveDemoUrl || "",
    figmaUrl: event.projectLink?.figmaUrl || "",
    apiDocsUrl: event.projectLink?.apiDocsUrl || "",
    demoVideoUrl: event.projectLink?.demoVideoUrl || "",
    pptUrl: event.projectLink?.pptUrl || "",
    reportUrl: event.projectLink?.reportUrl || "",
    deploymentStatus: event.projectLink?.deploymentStatus || "Not Deployed",
    developmentStage: event.projectLink?.developmentStage || "Planning",
  });

  const [reg, setReg] = useState({
    status: event.registration?.status || "Not Started",
    registrationId: event.registration?.registrationId || "",
    unstopApplicationUrl: event.registration?.unstopApplicationUrl || "",
    submissionReferenceId: event.registration?.submissionReferenceId || "",
    submissionStatus: event.registration?.submissionStatus || "Not Submitted",
    confirmationNote: event.registration?.confirmationNote || "",
    checklist: event.registration?.checklist || [],
  });

  const canEditProj =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    Boolean(myMembership?.permissions?.canManageProject);

  const canEditReg =
    mode === "admin" ||
    Boolean(myMembership?.isTeamLeader) ||
    Boolean(myMembership?.isCoordinator) ||
    Boolean(myMembership?.permissions?.canUpdateSubmissions);

  if (tab === "project") {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-[#FF6B2C]" /> Event Project &amp; Engineering Tracker
          </h3>
          <span className="px-3 py-1 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] font-semibold">
            Stage: {proj.developmentStage}
          </span>
        </div>

        {/* Development Stage Bar */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {PROJECT_DEV_STAGES.map((stage) => {
            const active = proj.developmentStage === stage;
            return (
              <button
                key={stage}
                type="button"
                disabled={!canEditProj}
                onClick={() => setProj({ ...proj, developmentStage: stage })}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-semibold border transition ${
                  active
                    ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                    : "bg-[#08090D] text-slate-400 border-white/10"
                }`}
              >
                {stage}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mode === "admin" && availableProjects.length > 0 && (
            <div className="md:col-span-2">
              <label className="text-slate-400 block mb-1">
                Link Existing Creative Tanks Project (optional — avoids duplicates)
              </label>
              <select
                value={proj.linkedProjectId}
                onChange={(e) => {
                  const p = availableProjects.find((x) => x._id === e.target.value);
                  setProj({
                    ...proj,
                    linkedProjectId: e.target.value,
                    projectName: p?.title || proj.projectName,
                    githubUrl: p?.githubUrl || proj.githubUrl,
                    liveDemoUrl: p?.liveUrl || proj.liveDemoUrl,
                    figmaUrl: p?.figmaUrl || proj.figmaUrl,
                    techStackText: p?.technologies?.join(", ") || proj.techStackText,
                  });
                }}
                className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white"
              >
                <option value="">Standalone Event Project</option>
                {availableProjects.map((ap) => (
                  <option key={ap._id} value={ap._id}>
                    {ap.title} ({ap.agencyStatus || ap.status})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-slate-400 block mb-1">Project Name</label>
            <input disabled={!canEditProj} value={proj.projectName} onChange={(e) => setProj({ ...proj, projectName: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Tech Stack (comma-separated)</label>
            <input disabled={!canEditProj} value={proj.techStackText} onChange={(e) => setProj({ ...proj, techStackText: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">GitHub Repository URL</label>
            <input disabled={!canEditProj} value={proj.githubUrl} onChange={(e) => setProj({ ...proj, githubUrl: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Live Demo / Deployment URL</label>
            <input disabled={!canEditProj} value={proj.liveDemoUrl} onChange={(e) => setProj({ ...proj, liveDemoUrl: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Figma Design URL</label>
            <input disabled={!canEditProj} value={proj.figmaUrl} onChange={(e) => setProj({ ...proj, figmaUrl: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Demo Video URL</label>
            <input disabled={!canEditProj} value={proj.demoVideoUrl} onChange={(e) => setProj({ ...proj, demoVideoUrl: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          </div>
          <textarea rows={2} disabled={!canEditProj} placeholder="Problem Statement..." value={proj.problemStatement} onChange={(e) => setProj({ ...proj, problemStatement: e.target.value })} className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
          <textarea rows={2} disabled={!canEditProj} placeholder="Solution Architecture..." value={proj.solution} onChange={(e) => setProj({ ...proj, solution: e.target.value })} className="rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>

        {canEditProj && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                onSaveProject({
                  ...proj,
                  techStack: proj.techStackText.split(",").map((s: string) => s.trim()).filter(Boolean),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
            >
              <Save className="w-3.5 h-3.5" /> Save Project Progress
            </button>
          </div>
        )}
      </div>
    );
  }

  // Submissions & Registration Tracker
  const doneCount = reg.checklist.filter((c: any) => c.completed).length;
  const pct = reg.checklist.length ? Math.round((doneCount / reg.checklist.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121720] p-6 space-y-5 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-[#FF6B2C]" /> Registration &amp; Submission Tracker
        </h3>
        <span className="text-xs font-bold text-emerald-300">{pct}% Checklist Complete</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-slate-400 block mb-1">Registration Status</label>
          <select disabled={!canEditReg} value={reg.status} onChange={(e) => setReg({ ...reg, status: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white">
            {REGISTRATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Registration / Team Reference ID</label>
          <input disabled={!canEditReg} value={reg.registrationId} onChange={(e) => setReg({ ...reg, registrationId: e.target.value })} placeholder="Official reference ID (no passwords)" className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white" />
        </div>
        <div>
          <label className="text-slate-400 block mb-1">Submission Status</label>
          <select disabled={!canEditReg} value={reg.submissionStatus} onChange={(e) => setReg({ ...reg, submissionStatus: e.target.value })} className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3 py-2 text-white">
            <option value="Not Submitted">Not Submitted</option>
            <option value="In Progress">In Progress</option>
            <option value="Submitted">Submitted</option>
            <option value="Verified">Verified</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {reg.checklist.map((item: any) => (
          <label
            key={item.id}
            className="flex items-center gap-2.5 rounded-xl bg-[#08090D] border border-white/10 p-3 cursor-pointer"
          >
            <input
              type="checkbox"
              disabled={!canEditReg}
              checked={item.completed}
              onChange={() =>
                setReg({
                  ...reg,
                  checklist: reg.checklist.map((c: any) =>
                    c.id === item.id ? { ...c, completed: !c.completed } : c
                  ),
                })
              }
            />
            <span className={item.completed ? "line-through text-slate-400" : "text-white"}>
              {item.label}
            </span>
          </label>
        ))}
      </div>

      {canEditReg && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSaveRegistration(reg)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-4 py-2 text-xs font-bold text-white"
          >
            <Save className="w-3.5 h-3.5" /> Save Registration &amp; Checklist
          </button>
        </div>
      )}
    </div>
  );
}
