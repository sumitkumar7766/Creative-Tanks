import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { AchievementCard } from "@/models/AchievementCard";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicAchievementCardPage({
  params,
}: {
  params: Promise<{ shareSlug: string }>;
}) {
  const { shareSlug } = await params;
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();

  const card = await AchievementCard.findOne({ shareSlug, verified: true }).lean();
  if (!card) notFound();

  return (
    <div className="min-h-screen bg-[#08090D] text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full rounded-3xl bg-gradient-to-br from-[#0D1016] to-[#1A0D07] border-2 border-[#FF6B2C] p-8 sm:p-10 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black tracking-widest uppercase text-[#FF6B2C]">
            CREATIVE TANKS // VERIFIED CREDENTIAL
          </span>
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </div>

        <div className="space-y-1">
          <div className="text-xs uppercase font-mono text-slate-400">
            {card.cardType.replace("_", " ")}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black">{card.memberName}</h1>
          <div className="text-xl font-extrabold text-[#FF6B2C] uppercase">
            {card.positionOrRole}
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-1">
          <div className="text-lg font-bold text-white">{card.title}</div>
          <div className="text-xs text-slate-400">
            {card.eventOrOrg} • {card.dateLabel}
          </div>
        </div>

        {(card.technologies || []).length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {card.technologies.map((t: string) => (
              <span key={t} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-[#FF6B2C]">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-xs text-slate-400">
          <span>Verified by Creative Tanks Agency OS</span>
          <Link href="/" className="text-[#FF6B2C] font-bold inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Visit Creative Tanks
          </Link>
        </div>
      </div>
    </div>
  );
}
