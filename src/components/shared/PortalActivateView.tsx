"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";

export default function PortalActivateView({
  userType,
  loginHref,
  portalLabel,
}: {
  userType: "client" | "team";
  loginHref: string;
  portalLabel: string;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";

  const [checking, setChecking] = useState(true);
  const [inviteInfo, setInviteInfo] = useState<any>(null);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("Activation token is missing.");
      setChecking(false);
      return;
    }
    fetch(`/api/auth/activate?token=${encodeURIComponent(token)}&type=${userType}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setInviteInfo(json.data);
        else setError(json.error || "Invalid or expired invitation.");
      })
      .catch(() => setError("Failed to verify invitation"))
      .finally(() => setChecking(false));
  }, [token, userType]);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, userType }),
      });
      const json = await res.json();
      if (json.success) {
        setActivated(true);
        setTimeout(() => router.push(loginHref), 1500);
      } else {
        setError(json.error || "Activation failed");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08090D] flex items-center justify-center p-4 text-[#F5F7FA]">
      <div className="w-full max-w-md rounded-3xl bg-[#121720] border border-[#242C38] p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#08090D] border border-[#FF6B2C]/40 mx-auto">
            <img src="/images/logo.png" alt="Creative Tanks" className="w-full h-full object-contain p-1" />
          </div>
          <h1 className="text-xl font-black">Activate {portalLabel}</h1>
        </div>

        {checking ? (
          <div className="text-center text-xs text-[#8B96A5] py-8">Verifying secure invitation...</div>
        ) : activated ? (
          <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <div className="text-sm font-bold text-white">Account Activated!</div>
            <p className="text-xs text-[#8B96A5]">Redirecting you to sign in...</p>
            <Link href={loginHref} className="inline-block text-xs text-[#FF6B2C] font-bold underline">
              Go to Login
            </Link>
          </div>
        ) : !inviteInfo ? (
          <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-red-400 mx-auto" />
            <div className="text-xs text-red-300">{error}</div>
            <Link href="/" className="inline-block text-xs text-[#8B96A5] hover:text-white">
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-4">
            <div className="p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs">
              Activating account for: <strong className="text-[#FF6B2C]">{inviteInfo.email}</strong>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#8B96A5] mb-1">
                Create Password (min. 8 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8B96A5] absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8B96A5] mb-1">Confirm Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8B96A5] absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-sm text-white focus:border-[#FF6B2C] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF6B2C] to-[#FF5514] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? "Activating..." : "Set Password & Activate"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
