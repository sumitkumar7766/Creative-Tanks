import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import { getPublicTeamMembers, getWebsiteSettings } from "@/lib/data-provider";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicTeamPage() {
  const [members, settings] = await Promise.all([getPublicTeamMembers(), getWebsiteSettings()]);

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white">
      <BackgroundCanvas3D />
      <Navbar />
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
            Engineering & Design Roster
          </span>
          <h1 className="text-3xl sm:text-5xl font-black">Meet Creative Tanks Team.</h1>
          <p className="text-sm text-slate-300">
            Verified engineers, hackathon winners, and digital product architects.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((m: any) => (
            <div key={m._id || m.name} className="p-6 rounded-3xl bg-[#0E1015]/90 border border-white/10 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <img
                  src={m.avatar || "/images/logo.png"}
                  alt={m.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-white/10"
                />
                <div>
                  <h2 className="text-lg font-bold text-white">{m.name}</h2>
                  <div className="text-xs text-[#FF6B35] font-semibold">{m.designation}</div>
                </div>
                <p className="text-xs text-slate-300 line-clamp-3">{m.bio}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(m.skills || []).slice(0, 5).map((s: string) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-mono text-slate-300">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {m.username && (
                <Link
                  href={`/team/${m.username}`}
                  className="pt-3 border-t border-white/10 text-xs font-bold text-[#FF6B35] inline-flex items-center gap-1"
                >
                  View Verified Profile <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
