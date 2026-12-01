"use client";

import React, { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import confetti from "canvas-confetti";
import { Mail, Phone, MapPin, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";
import { generateWhatsAppLink } from "@/lib/whatsapp";

export default function ContactClient({ settings }: { settings?: any }) {
  const email = settings?.email || "creativetanksteam@gmail.com";
  const phone = settings?.phone || "+91 62044 14757";
  const whatsappNumber = settings?.whatsappNumber || "916204414757";
  const address = settings?.address || "Tech City, Innovation Hub, India";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    serviceCategory: "Website Development",
    description: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          source: "contact_modal",
          budget: "Not decided",
          timeline: "Flexible",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSubmittedId(data.enquiryId);
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 },
          colors: ["#FF6B35", "#F59E0B", "#FFFFFF"],
        });
      } else {
        alert(data.error || "Failed to submit message");
      }
    } catch (err: any) {
      alert("Submission error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="page_view" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Contact Channels */}
          <div className="lg:col-span-5 space-y-6 sm:space-y-8">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF6B35] flex items-center gap-1.5">
                <span className="text-[#FF6B35] font-black">//</span> Direct Contact
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Let&apos;s Build Something Extraordinary.
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Whether you have an upcoming software project, need a hackathon-level technical
                consultation, or want to discuss enterprise architecture, we&apos;re here.
              </p>
            </div>

            <div className="space-y-3.5 sm:space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#0E1015]/90 border border-white/10 flex items-center gap-4">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Direct Email</div>
                  <a
                    href={`mailto:${email}`}
                    className="text-xs sm:text-sm font-bold text-white hover:text-[#FF6B35] transition-colors"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#0E1015]/90 border border-white/10 flex items-center gap-4">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Call / WhatsApp</div>
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    className="text-xs sm:text-sm font-bold text-white hover:text-[#FF6B35] transition-colors"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#0E1015]/90 border border-white/10 flex items-center gap-4">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FF6B35]/15 border border-[#FF6B35]/30 text-[#FF6B35] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">HQ Location</div>
                  <div className="text-xs sm:text-sm font-bold text-white">{address}</div>
                </div>
              </div>
            </div>

            {/* Instant WhatsApp Card */}
            <div className="p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#25D366]/20 to-[#0E1015] border border-[#25D366]/40 space-y-3 shadow-xl">
              <div className="flex items-center gap-2 text-[#25D366] text-xs font-bold uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>Instant Technical WhatsApp</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Prefer immediate messaging? Reach out directly on WhatsApp for same-hour response.
              </p>
              <a
                href={generateWhatsAppLink(whatsappNumber, {
                  customMessage:
                    "Hello Creative Tanks, I'm reaching out from your website contact page to discuss a new software project.",
                })}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold transition-all shadow-md shadow-[#25D366]/30"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right Column: Direct Contact Form */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0E1015]/90 border border-white/10 p-6 sm:p-8 lg:p-10 shadow-2xl">
            {submittedId ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">Message Dispatched!</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto">
                  Thank you! We will review your message and reply promptly.
                </p>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-[#FF6B35]">
                  Enquiry ID: {submittedId}
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1 mb-6">
                  <h2 className="text-xl sm:text-2xl font-black text-white">Send Us an Enquiry</h2>
                  <p className="text-xs text-slate-400">
                    Fill out the form below and we will get back to you with next steps.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Jane Doe"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="jane@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 62044 14757"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Company / Organization (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Company Name"
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Service of Interest
                  </label>
                  <select
                    value={form.serviceCategory}
                    onChange={(e) => setForm({ ...form, serviceCategory: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#12151D] border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                  >
                    <option value="Website Development">Website Development (From ₹1,399)</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="AI & ML Solutions">AI & Machine Learning</option>
                    <option value="SaaS Development">SaaS Development</option>
                    <option value="UI/UX Design">UI/UX & 3D Design</option>
                    <option value="Custom Software">Custom Enterprise Software</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Project Summary & Scope *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Tell us about what you want to build, key goals, and any deadlines..."
                    className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                >
                  <span>{submitting ? "Transmitting..." : "Send Project Request"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer settings={settings} />
      <WhatsAppButton phoneNumber={whatsappNumber} />
    </div>
  );
}
