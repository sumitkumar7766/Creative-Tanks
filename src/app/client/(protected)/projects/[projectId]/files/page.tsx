"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ClientProjectNav from "@/components/client/ClientProjectNav";
import { Download } from "lucide-react";

export default function ClientProjectFilesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [files, setFiles] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/client/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setFiles(j.data?.files || []));
  }, [projectId]);

  return (
    <div className="space-y-5">
      <ClientProjectNav projectId={projectId} />
      <h1 className="text-xl font-black">Authorized Project Files & Deliverables</h1>
      {files.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#121720] border border-[#242C38] text-xs text-[#8B96A5] text-center">
          No client-accessible deliverables uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {files.map((f) => (
            <div key={f._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono text-[#FF6B2C]">{f.category} • {f.version}</div>
                <div className="text-sm font-bold text-white">{f.name}</div>
                <div className="text-[11px] text-[#8B96A5]">{new Date(f.createdAt).toLocaleDateString()}</div>
              </div>
              <a
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
