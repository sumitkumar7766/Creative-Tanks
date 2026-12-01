"use client";

import React, { useEffect, useState } from "react";

export default function TeamProfilePage() {
  const [form, setForm] = useState<any>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/team/profile")
      .then((r) => r.json())
      .then((j) => j.success && setForm(j.data));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/team/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        skills: typeof form.skills === "string" ? form.skills.split(",").map((s: string) => s.trim()).filter(Boolean) : form.skills,
        technologies: typeof form.technologies === "string" ? form.technologies.split(",").map((s: string) => s.trim()).filter(Boolean) : form.technologies,
      }),
    });
    const j = await res.json();
    setMsg(j.success ? "Profile updated!" : j.error || "Update failed");
  };

  if (!form) return <div className="p-6 text-xs text-[#8B96A5]">Loading profile...</div>;

  const inputCls = "w-full px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white";

  return (
    <form onSubmit={save} className="max-w-2xl p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-4">
      <h1 className="text-xl font-black">My Team Profile & Availability</h1>
      {msg && <div className="p-3 rounded-xl bg-[#FF6B2C]/10 text-[#FF6B2C] text-xs">{msg}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Full Name</label>
          <input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Public Username</label>
          <input value={form.username || ""} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="sumit-kumar" className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Availability</label>
          <select value={form.availabilityStatus || "available"} onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })} className={inputCls}>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="overloaded">Overloaded</option>
            <option value="offline">Offline</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">LinkedIn URL</label>
          <input value={form.linkedin || ""} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">GitHub URL</label>
          <input value={form.github || ""} onChange={(e) => setForm({ ...form, github: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Portfolio URL</label>
          <input value={form.portfolioUrl || ""} onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} className={inputCls} />
        </div>
      </div>
      <div>
        <label className="block text-xs text-[#8B96A5] mb-1">Short Bio</label>
        <textarea rows={3} value={form.bio || ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label className="block text-xs text-[#8B96A5] mb-1">Skills (comma separated)</label>
        <input
          value={Array.isArray(form.skills) ? form.skills.join(", ") : form.skills || ""}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          className={inputCls}
        />
      </div>
      <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
        Save Profile
      </button>
    </form>
  );
}
