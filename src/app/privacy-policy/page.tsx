import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#08090D] text-white">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-24 space-y-6">
        <h1 className="text-3xl sm:text-4xl font-black text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">Effective Date: November 2026</p>

        <div className="space-y-4 text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-6">
          <p>
            At Creative Tanks (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), we take your
            privacy seriously. This Privacy Policy explains how we collect, use, disclose, and
            safeguard your information when you visit our website and use our custom project builder.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">1. Information We Collect</h2>
          <p>
            We collect personal information that you voluntarily provide to us when submitting an
            enquiry, including your name, email address, phone number, company name, and technical
            project requirements.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">2. Use of Your Information</h2>
          <p>
            We use the information collected solely to respond to project enquiries, provide
            quotations, communicate regarding technical deliverables, and improve our services. We
            do not sell or rent your personal information to third parties.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">3. Data Security & Retention</h2>
          <p>
            We implement industry-standard technical measures including HTTPS encryption, secure
            salted hashing, and access-controlled databases to protect your personal data.
          </p>

          <h2 className="text-lg font-bold text-white pt-4">4. Contact Us</h2>
          <p>
            If you have questions about this policy, contact us at:{" "}
            <a href="mailto:creativetanksteam@gmail.com" className="text-[#FF6B35]">
              creativetanksteam@gmail.com
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
