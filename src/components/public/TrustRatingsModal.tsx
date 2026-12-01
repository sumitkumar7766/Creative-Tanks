"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Star,
  ShieldCheck,
  Building2,
  GraduationCap,
  Briefcase,
  X,
  FolderGit2,
  ArrowRight,
  Lock,
} from "lucide-react";

interface TrustRatingsModalProps {
  testimonials: any[];
  projects?: any[];
}

export default function TrustRatingsModal({ testimonials = [] }: TrustRatingsModalProps) {
  const [open, setOpen] = useState(false);

  const avgRating =
    testimonials.length > 0
      ? (
          testimonials.reduce((sum, t) => sum + (Number(t.rating) || 5), 0) / testimonials.length
        ).toFixed(1)
      : "5.0";

  return (
    <>
      {/* Clickable Trust & Star Rating Bar (No Avatar Images) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto text-left pt-3 sm:pt-4 border-t border-white/10 group cursor-pointer focus:outline-none"
      >
        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 p-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-[#FF6B35]/50 transition-all">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs font-black text-white">{avgRating}/5</span>
              <span className="text-[11px] text-slate-400">
                ({testimonials.length} {testimonials.length === 1 ? "Review" : "Reviews"})
              </span>
            </div>

            <div className="text-xs text-slate-300 font-medium leading-tight">
              Trusted by <span className="text-white font-semibold">Clients</span>,{" "}
              <span className="text-slate-400">Institutions & Organizations</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 ml-auto">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FF6B35]/10 border border-[#FF6B35]/30 text-[10px] font-semibold text-[#FF6B35]">
              <Briefcase className="w-3 h-3" /> Clients
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-semibold text-slate-300">
              <GraduationCap className="w-3 h-3 text-amber-400" /> Institutions
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-semibold text-slate-300">
              <Building2 className="w-3 h-3 text-emerald-400" /> Organizations
            </span>
          </div>
        </div>
      </button>

      {/* Verified Ratings Modal (Read-Only Public View; Reviews Submitted Only via Client Portal) */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#0E1015] border border-white/15 shadow-2xl p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified Client Ratings & Reviews</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Trusted by Clients, Institutions & Organizations
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                aria-label="Close ratings popup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Verified Project Ratings List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Verified Project Reviews ({testimonials.length})
              </h3>

              {testimonials.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-slate-400 text-center">
                  No published client reviews yet. Verified reviews appear here once delivered projects are rated by clients and approved.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {testimonials.map((t, idx) => (
                    <div
                      key={t._id || idx}
                      className="p-4 rounded-2xl bg-[#121720] border border-white/10 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className={`w-3.5 h-3.5 ${
                                sIdx < (Number(t.rating) || 5)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-600"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-amber-400">
                          {Number(t.rating) || 5}/5
                        </span>
                      </div>

                      {t.projectReference && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[10px] font-semibold text-[#FF6B35]">
                          <FolderGit2 className="w-3 h-3" />
                          <span>Project: {t.projectReference}</span>
                        </div>
                      )}

                      <p className="text-xs text-slate-200 leading-relaxed italic">
                        &ldquo;{t.testimonial}&rdquo;
                      </p>

                      <div className="pt-2 border-t border-white/5">
                        <div className="text-xs font-bold text-white">{t.clientName}</div>
                        <div className="text-[11px] text-slate-400">
                          {t.designation}
                          {t.organization ? ` • ${t.organization}` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Client Portal Review CTA (Authenticated Clients Only) */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#121720] border border-[#242C38]">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#FF6B35] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-white">Verified Clients Only</div>
                  <div className="text-slate-400">
                    Sign in to your registered Client Portal to rate and review your delivered project.
                  </div>
                </div>
              </div>
              <Link
                href="/client/login"
                onClick={() => setOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#FF6B35] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <span>Client Login</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
