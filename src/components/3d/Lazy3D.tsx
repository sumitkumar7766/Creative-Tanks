"use client";

import dynamic from "next/dynamic";

export const LazyBackgroundCanvas3D = dynamic(() => import("./BackgroundCanvas3D"), {
  ssr: false,
  loading: () => null,
});

export const LazyHeroScene3D = dynamic(() => import("./HeroScene3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[440px] rounded-3xl bg-[#0D1016]/60 border border-white/5 animate-pulse flex items-center justify-center">
      <div className="w-12 h-12 rounded-full border-2 border-[#FF6B35]/30 border-t-[#FF6B35] animate-spin" />
    </div>
  ),
});

export const LazyTrophyScene3D = dynamic(() => import("./TrophyScene3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[260px] rounded-3xl bg-[#0D1016]/60 border border-white/5 animate-pulse flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-[#FF6B35]/30 border-t-[#FF6B35] animate-spin" />
    </div>
  ),
});

export const LazyConfigurator3D = dynamic(() => import("./Configurator3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] rounded-3xl bg-[#0D1016]/60 border border-white/5 animate-pulse flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-[#FF6B35]/30 border-t-[#FF6B35] animate-spin" />
    </div>
  ),
});
