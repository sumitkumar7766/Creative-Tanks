import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import PublicReviewsClient from "@/components/public/PublicReviewsClient";
import { getWebsiteSettings } from "@/lib/data-provider";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Client Reviews & Testimonials | Creative Tanks",
  description: "Verified ratings and client testimonials for Creative Tanks software deliveries.",
};

export default async function ReviewsPage() {
  const settings = await getWebsiteSettings();
  return (
    <div className="relative min-h-screen bg-[#08090D] text-white">
      <BackgroundCanvas3D />
      <Navbar />
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-10">
        <div className="max-w-3xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35]">
            Verified Client Reviews
          </span>
          <h1 className="text-3xl sm:text-5xl font-black">Client Ratings & Testimonials.</h1>
          <p className="text-sm text-slate-300">
            Every review is linked to a delivered project and verified by Creative Tanks.
          </p>
        </div>
        <PublicReviewsClient />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
