"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function TeamProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [data, setData] = useState<any>(null);
  const [report, setReport] = useState({
    workedOn: "",
    completedWork: "",
    progressPercent: 50,
    hoursWorked: 4,
    blockers: "",
    nextSteps: "",
  });
  const [fileForm, setFileForm] = useState({ name: "", url: "", category: "Development" });

  const load = useCallback(() => {
    fetch(`/api/team/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data));
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/team/daily-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, ...report }),
    });
    setReport({ workedOn: "", completedWork: "", progressPercent: 50, hoursWorked: 4, blockers: "", nextSteps: "" });
    load();
  };

  const uploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/team/files", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, ...fileForm }),
    });
    setFileForm({ name: "", url: "", category: "Development" });
    load();
  };

  if (!data?.project) return <div className="p-6 text-xs text-[#8B96A5]">Loading project workspace...</div>;

  const { project, tasks, reports, files } = data;
  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] flex justify-between items-center">
        <div>
          <span className="text-[10px] font-mono text-[#FF6B2C]">{project.agencyStatus}</span>
          <h1 className="text-xl font-black">{project.title}</h1>
        </div>
        <span className="text-2xl font-black text-[#FF6B2C]">{project.calculatedProgress ?? 0}%</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Progress Report Submission */}
        <form onSubmit={submitReport} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-sm font-black">Submit Daily Progress Report</h2>
          <textarea
            rows={2}
            required
            placeholder="What did you work on today? *"
            value={report.workedOn}
            onChange={(e) => setReport({ ...report, workedOn: e.target.value })}
            className={inputCls}
          />
          <textarea
            rows={2}
            placeholder="Completed work summary (shown to client if approved by admin)"
            value={report.completedWork}
            onChange={(e) => setReport({ ...report, completedWork: e.target.value })}
            className={inputCls}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-[#8B96A5]">Progress %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={report.progressPercent}
                onChange={(e) => setReport({ ...report, progressPercent: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="text-[11px] text-[#8B96A5]">Hours Worked</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={report.hoursWorked}
                onChange={(e) => setReport({ ...report, hoursWorked: Number(e.target.value) })}
                className={inputCls}
              />
            </div>
          </div>
          <input
            placeholder="Blockers (if any)"
            value={report.blockers}
            onChange={(e) => setReport({ ...report, blockers: e.target.value })}
            className={inputCls}
          />
          <input
            placeholder="Next steps"
            value={report.nextSteps}
            onChange={(e) => setReport({ ...report, nextSteps: e.target.value })}
            className={inputCls}
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Submit Daily Report
          </button>
        </form>

        {/* Project Tasks & File Upload */}
        <div className="space-y-5">
          <form onSubmit={uploadFile} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
            <h2 className="text-sm font-black">Upload Deliverable / File (Internal)</h2>
            <input
              required
              placeholder="File Name"
              value={fileForm.name}
              onChange={(e) => setFileForm({ ...fileForm, name: e.target.value })}
              className={inputCls}
            />
            <input
              required
              placeholder="File / Cloudinary URL"
              value={fileForm.url}
              onChange={(e) => setFileForm({ ...fileForm, url: e.target.value })}
              className={inputCls}
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
              Upload File
            </button>
          </form>

          <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-2">
            <h2 className="text-sm font-black">Project Tasks ({tasks.length})</h2>
            {tasks.map((t: any) => (
              <Link
                key={t._id}
                href={`/team/tasks/${t._id}`}
                className="block p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs flex justify-between"
              >
                <span>{t.title}</span>
                <span className="text-[#FF6B2C] font-bold">{t.status}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
        <h2 className="text-sm font-black">Daily Work Logs ({reports.length})</h2>
        <div className="space-y-2">
          {reports.map((r: any) => (
            <div key={r._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs flex justify-between gap-4">
              <div>
                <div className="font-bold text-white">{r.memberName} • {new Date(r.date).toLocaleDateString()}</div>
                <p className="text-[#8B96A5]">{r.workedOn}</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold self-start capitalize">
                {r.reviewStatus}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
