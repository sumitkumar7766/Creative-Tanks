"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useToast } from "@/components/admin/ToastContext";
import { Trophy, Plus, CheckCircle2, Trash2 } from "lucide-react";

export default function AdminHackathonsPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<{ hackathons: any[]; members: any[] }>({ hackathons: [], members: [] });
  const [form, setForm] = useState({
    name: "",
    organizer: "",
    location: "Hybrid",
    mode: "hybrid",
    startDate: "",
    teamName: "Creative Tanks",
    projectSubmitted: "",
    result: "Winner",
    prize: "",
    certificate: "",
    proofUrl: "",
    memberIds: [] as string[],
  });

  const load = useCallback(() => {
    fetch("/api/admin/hackathons")
      .then((r) => r.json())
      .then((j) => j.success && setData(j.data));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const members = form.memberIds.map((mId) => {
      const m = data.members.find((x) => x._id === mId);
      return { memberId: mId, memberName: m?.name || "Member", role: m?.designation || "Developer" };
    });
    const res = await fetch("/api/admin/hackathons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, members }),
    });
    if ((await res.json()).success) {
      showToast("Hackathon saved");
      setForm({
        name: "",
        organizer: "",
        location: "Hybrid",
        mode: "hybrid",
        startDate: "",
        teamName: "Creative Tanks",
        projectSubmitted: "",
        result: "Winner",
        prize: "",
        certificate: "",
        proofUrl: "",
        memberIds: [],
      });
      load();
    }
  };

  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#FF6B2C]" /> Hackathon Management
        </h1>
        <p className="text-xs text-[#8B96A5]">Track team hackathons, assign participating members, and verify submissions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={submit} className="lg:col-span-5 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit">
          <div className="text-sm font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-[#FF6B2C]" /> Add Hackathon Record</div>
          <input required placeholder="Hackathon Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          <input required placeholder="Organizer *" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} />
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputCls} />
          </div>
          <input placeholder="Project Submitted" value={form.projectSubmitted} onChange={(e) => setForm({ ...form, projectSubmitted: e.target.value })} className={inputCls} />
          <select value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value })} className={inputCls}>
            {["Winner", "First Place", "Second Place", "Third Place", "Finalist", "Grand Finalist", "Top Rank", "Special Award", "Participation"].map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <input placeholder="Prize" value={form.prize} onChange={(e) => setForm({ ...form, prize: e.target.value })} className={inputCls} />
          <input placeholder="Certificate URL" value={form.certificate} onChange={(e) => setForm({ ...form, certificate: e.target.value })} className={inputCls} />
          <input placeholder="Proof URL" value={form.proofUrl} onChange={(e) => setForm({ ...form, proofUrl: e.target.value })} className={inputCls} />
          <div className="space-y-1">
            <div className="text-[11px] text-[#8B96A5]">Participating Team Members</div>
            {data.members.map((m) => (
              <label key={m._id} className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={form.memberIds.includes(m._id)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      memberIds: e.target.checked
                        ? [...form.memberIds, m._id]
                        : form.memberIds.filter((x) => x !== m._id),
                    })
                  }
                />
                {m.name}
              </label>
            ))}
          </div>
          <button type="submit" className="w-full py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Save Hackathon
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {data.hackathons.map((h) => (
            <div key={h._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] flex flex-wrap justify-between items-center gap-3 text-xs">
              <div>
                <div className="font-bold text-white text-sm">{h.name}</div>
                <div className="text-[#8B96A5]">
                  {h.organizer} • <span className="text-[#FF6B2C] font-bold">{h.result}</span> • {h.approvalStatus}
                </div>
                <div className="text-[11px] text-[#8B96A5]">
                  Members: {(h.members || []).map((m: any) => m.memberName).join(", ") || "None"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {h.approvalStatus !== "approved" && (
                  <button
                    onClick={async () => {
                      await fetch(`/api/admin/hackathons/${h._id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ approvalStatus: "approved" }),
                      });
                      showToast("Hackathon approved");
                      load();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/hackathons/${h._id}`, { method: "DELETE" });
                    load();
                  }}
                  className="p-1.5 text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
