"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useToast } from "./ToastContext";
import {
  Mail,
  Send,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export default function EmailTestingConsole() {
  const { showToast } = useToast();
  const [info, setInfo] = useState<any>(null);
  const [template, setTemplate] = useState("admin-notification");
  const [to, setTo] = useState("");
  const [forceSendInDev, setForceSendInDev] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewSubject, setPreviewSubject] = useState("");
  const [sending, setSending] = useState(false);

  const loadStatus = useCallback(async () => {
    const res = await fetch("/api/admin/email-test");
    const j = await res.json();
    if (j.success) {
      setInfo(j.data);
      if (!to && j.data.config?.adminEmail) {
        setTo(j.data.config.adminEmail);
      }
    }
  }, [to]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  async function handlePreview() {
    const res = await fetch("/api/admin/email-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preview", template }),
    });
    const j = await res.json();
    if (j.success) {
      setPreviewHtml(j.data.html);
      setPreviewSubject(j.data.subject);
    }
  }

  async function handleSendTest(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/admin/email-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", template, to, forceSendInDev }),
      });
      const j = await res.json();
      if (j.success) {
        showToast(j.message || "Test processed!");
        loadStatus();
      } else {
        showToast(j.message || j.error || "Test failed", "error");
        loadStatus();
      }
    } finally {
      setSending(false);
    }
  }

  const cfg = info?.config;
  const usage = info?.usage;

  return (
    <div className="space-y-5 text-xs">
      {/* Provider Config & Quota Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-4 space-y-1.5">
          <div className="text-[#8B96A5] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B2C]" /> Provider Status
          </div>
          <div className="text-sm font-bold text-white">
            Resend API ({cfg?.apiKeyConfigured ? "Configured" : "Missing API Key"})
          </div>
          <div className="text-[11px] text-slate-400 truncate">Sender: {cfg?.from || "—"}</div>
          <div className="text-[11px] text-slate-400">
            Mode: {cfg?.devMode ? "Development Guard (Safe)" : "Live Delivery Enabled"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-4 space-y-1.5">
          <div className="text-[#8B96A5]">Daily Quota Usage</div>
          <div className="text-xl font-black text-white">
            {usage?.dailyUsed ?? 0} / {usage?.dailyLimit ?? 90}
          </div>
          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-[#FF6B2C]"
              style={{
                width: `${Math.min(
                  100,
                  Math.round(((usage?.dailyUsed || 0) / Math.max(1, usage?.dailyLimit || 90)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-4 space-y-1.5">
          <div className="text-[#8B96A5]">Monthly Quota Usage</div>
          <div className="text-xl font-black text-white">
            {usage?.monthlyUsed ?? 0} / {usage?.monthlyLimit ?? 2800}
          </div>
          <div className="text-[11px] text-slate-400">
            Webhook Secret: {cfg?.webhookSecretConfigured ? "Verified" : "Optional / Not Set"}
          </div>
        </div>
      </div>

      {cfg?.warnings?.length > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-amber-200 space-y-1">
          {cfg.warnings.map((w: string, i: number) => (
            <div key={i} className="flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" /> {w}
            </div>
          ))}
        </div>
      )}

      {/* Send Test Email & Template Preview */}
      <form
        onSubmit={handleSendTest}
        className="rounded-2xl border border-[#242C38] bg-[#121720] p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Mail className="w-4 h-4 text-[#FF6B2C]" /> Send Test Email &amp; Preview Template
          </div>
          <button
            type="button"
            onClick={loadStatus}
            className="text-slate-400 hover:text-white inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Logs
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white"
          >
            {(info?.templates || ["admin-notification"]).map((t: string) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            required
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Test recipient email..."
            className="rounded-xl bg-[#08090D] border border-[#242C38] px-3 py-2 text-white"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" /> Preview
            </button>
            <button
              type="submit"
              disabled={sending}
              className="flex-1 px-4 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#ff7f47] text-white font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> {sending ? "Sending..." : "Send Test"}
            </button>
          </div>
        </div>

        {cfg?.devMode && (
          <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceSendInDev}
              onChange={(e) => setForceSendInDev(e.target.checked)}
            />
            Force live Resend API call in development mode
          </label>
        )}

        {previewHtml && (
          <div className="rounded-xl border border-[#242C38] bg-[#08090D] p-3 space-y-2">
            <div className="text-[11px] text-slate-400">
              Subject Preview: <strong className="text-white">{previewSubject}</strong>
            </div>
            <iframe
              title="Email Template Preview"
              srcDoc={previewHtml}
              className="w-full h-[420px] rounded-lg border border-white/10 bg-[#08090D]"
            />
          </div>
        )}
      </form>

      {/* Recent Email Delivery Logs */}
      <div className="rounded-2xl border border-[#242C38] bg-[#121720] p-5 space-y-3">
        <div className="text-sm font-bold text-white">Recent Email Delivery Logs (Resend)</div>
        <div className="space-y-2 max-h-[380px] overflow-y-auto">
          {(info?.logs || []).length === 0 ? (
            <div className="text-slate-400 py-4 text-center">No email logs recorded yet.</div>
          ) : (
            (info?.logs || []).map((log: any) => (
              <div
                key={log._id}
                className="rounded-xl bg-[#08090D] border border-[#242C38] p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{log.subject}</div>
                  <div className="text-[11px] text-slate-400">
                    To: {log.recipient} · Type: {log.emailType}
                    {log.resendEmailId ? ` · ID: ${log.resendEmailId}` : ""}
                  </div>
                  {log.errorMessage && (
                    <div className="text-[11px] text-rose-400 mt-0.5">{log.errorMessage}</div>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    log.status === "Sent"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : log.status === "Deferred"
                      ? "bg-amber-500/15 text-amber-300"
                      : "bg-rose-500/15 text-rose-300"
                  }`}
                >
                  {log.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
