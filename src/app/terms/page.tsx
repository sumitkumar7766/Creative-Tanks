import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#08090D] text-white">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-24 space-y-6">
        <h1 className="text-3xl sm:text-4xl font-black text-white">Terms & Conditions</h1>
        <p className="text-xs text-slate-400">Effective Date: November 2026</p>

        <div className="space-y-4 text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-6">
          <p>
            Welcome to Creative Tanks. By accessing our platform, using the 3D requirement builder,
            or commissioning development services, you agree to comply with and be bound by the
            following terms and conditions.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">1. Scope of Estimates</h2>
          <p>
            All price calculations and delivery timelines generated through the online requirement
            builder or package cards are indicative estimates. A formal Statement of Work (SOW)
            specifying exact milestones, deliverables, and payment schedules is executed prior to
            project kickoff.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">2. Intellectual Property</h2>
          <p>
            Upon complete payment of agreed project invoices, full ownership of custom application
            source code and bespoke graphical assets is transferred to the client, excluding
            underlying open-source libraries or third-party APIs.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">3. Governing Law</h2>
          <p>
            These terms are governed by the laws of India. Any disputes arising in connection with
            these terms shall be subject to the exclusive jurisdiction of the competent courts in
            India.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
