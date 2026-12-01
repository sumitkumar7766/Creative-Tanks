"use client";

import React, { useEffect, useState, useCallback } from "react";
import AchievementCardStudio, { CardSourceOption } from "@/components/shared/AchievementCardStudio";

export default function TeamAchievementsPage() {
  const [memberName, setMemberName] = useState("Team Member");
  const [achievements, setAchievements] = useState<any[]>([]);
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: "",
    organizer: "",
    category: "hackathon",
    position: "Winner",
    year: 2026,
    description: "",
    certificateImage: "",
    proofUrl: "",
  });

  const load = useCallback(async () => {
    const [dRes, aRes, hRes, pRes] = await Promise.all([
      fetch("/api/team/dashboard").then((r) => r.json()),
      fetch("/api/team/achievements").then((r) => r.json()),
      fetch("/api/team/hackathons").then((r) => r.json()),
      fetch("/api/team/projects").then((r) => r.json()),
    ]);
    if (dRes.success) setMemberName(dRes.data.member.name);
    if (aRes.success) setAchievements(aRes.data || []);
    if (hRes.success) setHackathons(hRes.data || []);
    if (pRes.success) setProjects(pRes.data || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/team/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, verificationStatus: "submitted" }),
    });
    setForm({
      title: "",
      organizer: "",
      category: "hackathon",
      position: "Winner",
      year: 2026,
      description: "",
      certificateImage: "",
      proofUrl: "",
    });
    load();
  };

  const verifiedSources: CardSourceOption[] = [
    ...achievements
      .filter((a) => ["verified", "public"].includes(a.verificationStatus))
      .map((a) => ({
        id: a._id,
        cardType: "achievement" as const,
        title: a.title,
        subtitle: a.eventName,
        eventOrOrg: a.organizer,
        positionOrRole: a.position,
        dateLabel: String(a.year || 2026),
        technologies: a.technologies || [],
      })),
    ...hackathons
      .filter((h) => h.approvalStatus === "approved")
      .map((h) => ({
        id: h._id,
        cardType: "hackathon_winner" as const,
        title: h.name,
        subtitle: h.projectSubmitted || h.teamName,
        eventOrOrg: h.organizer,
        positionOrRole: h.result,
        dateLabel: h.startDate ? new Date(h.startDate).getFullYear().toString() : "2026",
        technologies: h.technologies || [],
      })),
    ...projects.map((p) => ({
      id: p._id,
      cardType: "project_contributor" as const,
      title: p.title,
      subtitle: p.tagline || "",
      eventOrOrg: "Creative Tanks Engineering",
      positionOrRole: "Project Contributor",
      dateLabel: new Date(p.createdAt).getFullYear().toString(),
      technologies: p.technologies || [],
    })),
  ];

  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-black">My Achievements & Shareable Cards</h1>

      <AchievementCardStudio memberName={memberName} sources={verifiedSources} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={submit} className="lg:col-span-5 p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3 h-fit">
          <h2 className="text-sm font-bold">Submit Achievement for Verification</h2>
          <input required placeholder="Achievement Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} />
          <input required placeholder="Organizer *" value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className={inputCls} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputCls}>
            <option value="hackathon">Hackathon</option>
            <option value="coding_competition">Coding Competition</option>
            <option value="certification">Certification</option>
            <option value="open_source">Open Source</option>
            <option value="research">Research</option>
            <option value="award">Award</option>
          </select>
          <input placeholder="Rank / Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className={inputCls} />
          <textarea rows={3} required placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} />
          <input placeholder="Certificate URL" value={form.certificateImage} onChange={(e) => setForm({ ...form, certificateImage: e.target.value })} className={inputCls} />
          <input placeholder="Proof URL" value={form.proofUrl} onChange={(e) => setForm({ ...form, proofUrl: e.target.value })} className={inputCls} />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Submit for Admin Verification
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {achievements.map((a) => (
            <div key={a._id} className="p-4 rounded-2xl bg-[#121720] border border-[#242C38] text-xs space-y-1">
              <div className="flex justify-between font-bold">
                <span className="text-white text-sm">{a.title}</span>
                <span className="px-2 py-0.5 rounded bg-[#FF6B2C]/15 text-[#FF6B2C] uppercase">
                  {a.verificationStatus}
                </span>
              </div>
              <div className="text-[#8B96A5]">{a.organizer} • {a.position} ({a.year})</div>
              <p className="text-[#8B96A5]">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
