"use client";

import React, { useEffect, useState } from "react";

export default function ClientProfilePage() {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/client/profile")
      .then((r) => r.json())
      .then((j) => j.success && setForm(j.data));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/client/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    setMsg(j.success ? "Profile updated!" : j.error || "Update failed");
    setSaving(false);
  };

  if (!form) return <div className="p-6 text-xs text-[#8B96A5]">Loading profile...</div>;

  const inputCls =
    "w-full px-3 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-5 bg-[#121720] border border-[#242C38] rounded-2xl p-6">
      <div>
        <h1 className="text-xl font-black">Client Profile & Preferences</h1>
        <p className="text-xs text-[#8B96A5]">{form.email} • {form.company}</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-[#FF6B2C]/10 text-[#FF6B2C] text-xs">{msg}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Full Name</label>
          <input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Phone</label>
          <input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">WhatsApp</label>
          <input value={form.whatsapp || ""} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-[#8B96A5] mb-1">Company Website</label>
          <input value={form.website || ""} onChange={(e) => setForm({ ...form, website: e.target.value })} className={inputCls} />
        </div>
      </div>

      <div>
        <label className="block text-xs text-[#8B96A5] mb-1">Address</label>
        <input value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
      </div>

      <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
