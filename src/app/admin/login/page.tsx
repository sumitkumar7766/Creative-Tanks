"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Mail, ArrowRight, Sparkles, Database } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@creativetanks.com");
  const [password, setPassword] = useState("CreativeAdmin2026!");
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState("");
  const [seedMsg, setSeedMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error || "Login failed. Check your credentials.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMsg("");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setSeedMsg(data.message || "Database seeded!");
    } catch (err: any) {
      setSeedMsg("Seed failed: " + err.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090D] flex items-center justify-center p-4 selection:bg-[#FF6B35] selection:text-white">
      {/* Background Glow */}
      <div className="absolute w-96 h-96 bg-[#FF6B35]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md rounded-3xl bg-[#0E1015]/95 border border-white/10 p-8 sm:p-10 shadow-2xl shadow-black/80 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF6B35] to-[#B3390B] p-[2px] mx-auto shadow-[0_0_20px_rgba(255,107,53,0.4)]">
            <div className="w-full h-full bg-[#08090D] rounded-[14px] flex items-center justify-center font-black text-xl">
              <span className="text-[#FF6B35]">C</span>
              <span className="text-white">T</span>
            </div>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Admin Gateway</h1>
          <p className="text-xs text-slate-400">
            Sign in to manage projects, enquiries, pricing, and system settings.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs text-center">
            {error}
          </div>
        )}

        {seedMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center">
            {seedMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>{loading ? "Authenticating..." : "Authorize Access"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Development Helper Box */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="text-[11px] text-slate-400 text-center">
            Default credentials pre-filled:
            <br />
            <span className="text-[#FF6B35] font-mono">admin@creativetanks.com</span> /{" "}
            <span className="text-[#FF6B35] font-mono">CreativeAdmin2026!</span>
          </div>

          <button
            type="button"
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 border border-white/10 transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-[#FF6B35]" />
            <span>{seeding ? "Seeding..." : "Seed / Reset Database Data"}</span>
          </button>
        </div>

        <div className="text-center">
          <a href="/" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
            ← Return to Public Website
          </a>
        </div>
      </div>
    </div>
  );
}
