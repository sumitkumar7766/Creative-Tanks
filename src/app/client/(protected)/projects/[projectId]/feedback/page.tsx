"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import ClientProjectNav from "@/components/client/ClientProjectNav";

export default function ClientProjectFeedbackPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [data, setData] = useState<any>(null);
  const [fbForm, setFbForm] = useState({ feedbackType: "General feedback", message: "" });
  const [crForm, setCrForm] = useState({ title: "", description: "", priority: "Normal" });

  const load = useCallback(() => {
    fetch(`/api/client/projects/${projectId}`)
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data));
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const sendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/client/projects/${projectId}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fbForm),
    });
    setFbForm({ feedbackType: "General feedback", message: "" });
    load();
  };

  const sendChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/client/projects/${projectId}/change-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(crForm),
    });
    setCrForm({ title: "", description: "", priority: "Normal" });
    load();
  };

  const decideChangeRequest = async (id: string, clientApproval: string) => {
    await fetch(`/api/client/projects/${projectId}/change-requests`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, clientApproval }),
    });
    load();
  };

  const feedbackList = data?.feedback || [];
  const crList = data?.changeRequests || [];

  return (
    <div className="space-y-6">
      <ClientProjectNav projectId={projectId} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submit Feedback */}
        <form onSubmit={sendFeedback} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-base font-black">Submit Project Feedback</h2>
          <select
            value={fbForm.feedbackType}
            onChange={(e) => setFbForm({ ...fbForm, feedbackType: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          >
            {["General feedback", "Design feedback", "Feature request", "Bug report", "Revision request"].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <textarea
            rows={3}
            required
            placeholder="Describe your feedback clearly..."
            value={fbForm.message}
            onChange={(e) => setFbForm({ ...fbForm, message: e.target.value })}
            className="w-full p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Send Feedback
          </button>

          <div className="space-y-2 pt-3 border-t border-[#242C38]">
            {feedbackList.map((f: any) => (
              <div key={f._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-[#FF6B2C]">{f.feedbackType}</span>
                  <span>{f.status}</span>
                </div>
                <p className="text-white">{f.message}</p>
                {f.replies?.map((r: any, i: number) => (
                  <div key={i} className="p-2 rounded bg-[#121720] text-[#8B96A5]">
                    <strong>{r.authorName}:</strong> {r.message}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </form>

        {/* Scope Change Requests */}
        <form onSubmit={sendChangeRequest} className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-base font-black">Scope Change Requests</h2>
          <input
            required
            placeholder="Change Request Title"
            value={crForm.title}
            onChange={(e) => setCrForm({ ...crForm, title: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />
          <textarea
            rows={3}
            required
            placeholder="Describe the new scope or change..."
            value={crForm.description}
            onChange={(e) => setCrForm({ ...crForm, description: e.target.value })}
            className="w-full p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Submit Change Request
          </button>

          <div className="space-y-2 pt-3 border-t border-[#242C38]">
            {crList.map((c: any) => (
              <div key={c._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs space-y-2">
                <div className="flex justify-between font-bold">
                  <span className="text-white">{c.title}</span>
                  <span className="text-[#FF6B2C]">{c.status}</span>
                </div>
                <p className="text-[#8B96A5]">{c.description}</p>
                {c.estimatedAdditionalCost && (
                  <div className="text-emerald-400">
                    Quote: +₹{c.estimatedAdditionalCost} (+{c.estimatedAdditionalDays || 0} days)
                  </div>
                )}
                {c.status === "Quoted" && c.clientApproval === "pending" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => decideChangeRequest(c._id, "accepted")}
                      className="px-3 py-1 rounded bg-emerald-600 text-white font-bold"
                    >
                      Accept Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => decideChangeRequest(c._id, "rejected")}
                      className="px-3 py-1 rounded bg-red-600 text-white font-bold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
