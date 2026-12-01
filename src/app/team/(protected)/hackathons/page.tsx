"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Trophy, ExternalLink } from "lucide-react";

export default function TeamHackathonsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: "",
    organizer: "",
    location: "Hybrid",
    teamName: "Creative Tanks",
    projectSubmitted: "",
    result: "Winner",
    prize: "",
    certificate: "",
    proofUrl: "",
  });

  const load = useCallback(() => {
    fetch("/api/team/hackathons")
      .then((r) => r.json())
      .then((j) => j.success && setItems(j.data || []));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/team/hackathons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({
      name: "",
      organizer: "",
      location: "Hybrid",
      teamName: "Creative Tanks",
      projectSubmitted: "",
      result: "Winner",
      prize: "",
      certificate: "",
      proofUrl: "",
    });
    load();
  };

  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-black flex items-center gap-2">
        <Trophy className="w-5 h-5 text-[#FF6B2C]" /> My Hackathons
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={submit} className="lg:col-span-5 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit">
          <h2 className="text-sm font-bold">Submit Hackathon Participation</h2>
          <input required placeholder="Hackathon Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          <input required placeholder="Organizer *" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className={inputCls} />
          <input placeholder="Project Submitted" value={form.projectSubmitted} onChange={(e) => setForm({ ...form, projectSubmitted: e.target.value })} className={inputCls} />
          <select value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} className={inputCls}>
            {["Winner", "First Place", "Second Place", "Third Place", "Finalist", "Grand Finalist", "Top Rank", "Special Award", "Participation"].map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <input placeholder="Prize / Honor" value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })} className={inputCls} />
          <input placeholder="Certificate URL" value={form.certificate} onChange={(e) => setForm({ ...form, certificate: e.target.value })} className={inputCls} />
          <input placeholder="Official Proof URL" value={form.proofUrl} onChange={(e) => setForm({ ...form, proofUrl: e.target.value })} className={inputCls} />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Submit for Verification
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {items.map((h) => (
            <div key={h._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-white text-sm">{h.name}</span>
                <span className="px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] font-bold">
                  {h.result} ({h.approvalStatus})
                </span>
              </div>
              <div className="text-[#8B96A5]">{h.organizer} • Team: {h.teamName}</div>
              {h.proofUrl && (
                <a href={h.proofUrl} target="_blank" rel="noreferrer" className="text-[#FF6B2C] inline-flex items-center gap-1">
                  Proof <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
