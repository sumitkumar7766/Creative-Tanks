"use client";

import React, { useState } from "react";
import { Settings, Save, CheckCircle2, Shield } from "lucide-react";

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    brandName: "CREATIVE TANKS",
    tagline: "We Build. We Innovate. We Deliver.",
    heroHeadline: "We Don't Just Build Projects. We Build What Comes Next.",
    heroSubhead:
      "From hackathon-winning innovations to real-world digital products, Creative Tanks transforms ambitious ideas into powerful technology.",
    whatsappNumber: "919876543210",
    email: "contact@creativetanks.com",
    phone: "+91 98765 43210",
    instagramUrl: "https://instagram.com/creativetanks",
    linkedinUrl: "https://linkedin.com/company/creativetanks",
    githubUrl: "https://github.com/creativetanks",
    hackathonsWon: "4+",
    projectsDelivered: "25+",
    liveProducts: "8+",
    clientsServed: "15+",
    technologiesCount: "20+",
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Global Website Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure branding, official WhatsApp number, contact info, and verified statistics.
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Website settings updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand & Hero Identity */}
        <div className="p-6 rounded-3xl bg-[#0E1015] border border-white/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FF6B35]">
            Brand & Hero Positioning
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Brand Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Hero Headline Statement
            </label>
            <input
              type="text"
              value={settings.heroHeadline}
              onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Hero Supporting Statement
            </label>
            <textarea
              rows={3}
              value={settings.heroSubhead}
              onChange={(e) => setSettings({ ...settings, heroSubhead: e.target.value })}
              className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
          </div>
        </div>

        {/* Contact & Social Settings */}
        <div className="p-6 rounded-3xl bg-[#0E1015] border border-white/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FF6B35]">
            Contact Channels & Official Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Official WhatsApp Number (wa.me)
              </label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Public Email
              </label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub URL</label>
              <input
                type="url"
                value={settings.githubUrl}
                onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                LinkedIn Company URL
              </label>
              <input
                type="url"
                value={settings.linkedinUrl}
                onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={settings.instagramUrl}
                onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Agency Verified Statistics Bar */}
        <div className="p-6 rounded-3xl bg-[#0E1015] border border-white/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#FF6B35]">
            Agency Statistics Counter
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Hackathons Won</label>
              <input
                type="text"
                value={settings.hackathonsWon}
                onChange={(e) => setSettings({ ...settings, hackathonsWon: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Projects Delivered</label>
              <input
                type="text"
                value={settings.projectsDelivered}
                onChange={(e) => setSettings({ ...settings, projectsDelivered: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Live Products</label>
              <input
                type="text"
                value={settings.liveProducts}
                onChange={(e) => setSettings({ ...settings, liveProducts: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Clients Served</label>
              <input
                type="text"
                value={settings.clientsServed}
                onChange={(e) => setSettings({ ...settings, clientsServed: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Technologies</label>
              <input
                type="text"
                value={settings.technologiesCount}
                onChange={(e) => setSettings({ ...settings, technologiesCount: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-bold"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30 hover:scale-105 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </form>
    </div>
  );
}
