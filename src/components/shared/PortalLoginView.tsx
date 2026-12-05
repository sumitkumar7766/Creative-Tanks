"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function PortalLoginView({
  title,
  subtitle,
  endpoint,
  redirectTo,
  badge,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  redirectTo: string;
  badge: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (json.success) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setError(json.error || "Sign in failed");
      }
    } catch {
      setError("Connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090D] flex items-center justify-center p-4 text-[#F5F7FA]">
      <div className="w-full max-w-md rounded-3xl bg-[#121720] border border-[#242C38] p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#08090D] border border-[#FF6B2C]/40 mx-auto">
            <img src="/images/logo.png" alt="Creative Tanks" className="w-full h-full object-contain p-1" />
          </div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 text-[#FF6B2C] text-[10px] font-bold uppercase tracking-wider">
            {badge}
          </span>
          <h1 className="text-2xl font-black">{title}</h1>
          <p className="text-xs text-[#8B96A5]">{subtitle}</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#8B96A5] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8B96A5] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#8B96A5] mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8B96A5] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FF5514] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            <span>{loading ? "Authenticating..." : "Sign In"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#242C38] text-center">
          <Link href="/" className="text-xs text-[#8B96A5] hover:text-white">
            ← Return to Creative Tanks
          </Link>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#121720] border border-[#242C38] p-6 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B2C]/15 border border-[#FF6B2C]/30 flex items-center justify-center mx-auto relative">
              <Lock className="w-5 h-5 text-[#FF6B2C]" />
              <Loader2 className="w-10 h-10 text-[#FF6B2C]/60 animate-spin absolute" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black text-[#F5F7FA]">Signing In...</h3>
              <p className="text-xs text-[#8B96A5]">
                Verifying credentials for <span className="text-white font-semibold">{email}</span>
              </p>
            </div>
            <p className="text-[11px] text-[#64748B]">Please wait while we open your {title}.</p>
          </div>
        </div>
      )}
    </div>
  );
}
