"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Star, ShieldCheck, FolderGit2 } from "lucide-react";

export default function PublicReviewsClient({ initialProjectSlug }: { initialProjectSlug?: string }) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [rating, setRating] = useState("0");

  useEffect(() => {
    const qs = new URLSearchParams();
    if (initialProjectSlug) qs.set("projectSlug", initialProjectSlug);
    if (category !== "all") qs.set("category", category);
    if (rating !== "0") qs.set("rating", rating);

    fetch(`/api/reviews?${qs}`)
      .then((r) => r.json())
      .then((j) => j.success && setReviews(j.data || []))
      .finally(() => setLoading(false));
  }, [initialProjectSlug, category, rating]);

  return (
    <div className="space-y-8">
      {!initialProjectSlug && (
        <div className="flex flex-wrap gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 rounded-xl bg-[#0E1015] border border-white/10 text-xs text-white"
          >
            <option value="all">All Categories</option>
            <option value="client">Client Projects</option>
            <option value="product">Products</option>
            <option value="real_world">Real World</option>
            <option value="innovation">Innovation</option>
          </select>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="px-4 py-2 rounded-xl bg-[#0E1015] border border-white/10 text-xs text-white"
          >
            <option value="0">All Ratings</option>
            <option value="5">5 Stars Only</option>
            <option value="4">4+ Stars</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-xs text-slate-400">Loading verified client reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#0E1015]/80 border border-white/10 text-center text-xs text-slate-400">
          No published reviews match the selected filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < (r.rating || 5) ? "fill-amber-400 text-amber-400" : "text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Client
                  </span>
                </div>

                {r.projectReference && (
                  <Link
                    href={r.projectSlug ? `/projects/${r.projectSlug}` : "/projects"}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[11px] font-semibold text-[#FF6B35]"
                  >
                    <FolderGit2 className="w-3 h-3" /> {r.projectReference}
                  </Link>
                )}

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                  &ldquo;{r.testimonial}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-white/10">
                <div className="text-sm font-bold text-white">{r.clientName}</div>
                <div className="text-xs text-slate-400">
                  {r.designation} • {r.organization}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
