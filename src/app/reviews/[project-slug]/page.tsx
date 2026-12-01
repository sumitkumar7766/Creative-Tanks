import React from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import PublicReviewsClient from "@/components/public/PublicReviewsClient";
import { getWebsiteSettings } from "@/lib/data-provider";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectReviewsPage({
  params,
}: {
  params: Promise<{ "project-slug": string }>;
}) {
  const p = await params;
  const projectSlug = p["project-slug"];
  const settings = await getWebsiteSettings();

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white">
      <BackgroundCanvas3D />
      <Navbar />
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24 space-y-8">
        <Link href={`/projects/${projectSlug}`} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Project
        </Link>
        <h1 className="text-3xl sm:text-4xl font-black">Verified Client Reviews</h1>
        <PublicReviewsClient initialProjectSlug={projectSlug} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
