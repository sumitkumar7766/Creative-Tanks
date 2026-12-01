"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Configurator3D from "@/components/3d/Configurator3D";
import BackgroundCanvas3D from "@/components/3d/BackgroundCanvas3D";
import AnalyticsTracker from "@/components/shared/AnalyticsTracker";
import MaintenanceScreen from "@/components/shared/MaintenanceScreen";
import confetti from "canvas-confetti";
import {
  Laptop,
  Smartphone,
  Cpu,
  Cloud,
  PenTool,
  Grid,
  ShoppingCart,
  Bot,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Shield,
  Database,
  Key,
  CreditCard,
  MessageSquare,
  Copy,
  Clock,
  IndianRupee,
} from "lucide-react";
import { generateWhatsAppLink } from "@/lib/whatsapp";

export default function BuildYourProjectPage() {
  const [step, setStep] = useState(1);
  const [service, setService] = useState("website");
  const [description, setDescription] = useState("");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(["admin-panel", "user-auth"]);
  const [selectedPackage, setSelectedPackage] = useState("professional");
  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(["whatsapp_api"]);
  const [budget, setBudget] = useState("₹5,000–₹15,000");
  const [timeline, setTimeline] = useState("1-month");
  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    whatsapp: "",
    company: "",
    referenceUrl: "",
  });

  const [estimate, setEstimate] = useState<any>({
    estimatedPrice: 4999,
    estimatedDays: 7,
    subtotal: 4999,
  });
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [dbRules, setDbRules] = useState<any[]>([]);
  const [dbPackages, setDbPackages] = useState<any[]>([]);
  const [maintenance, setMaintenance] = useState<any>(null);
  const [publicMeta, setPublicMeta] = useState({ whatsappNumber: "916204414757", email: "creativetanksteam@gmail.com" });

  useEffect(() => {
    fetch("/api/pricing/estimate")
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setDbRules(res.data.rules || []);
          setDbPackages(res.data.packages || []);
          if (res.data.maintenanceMode?.enabled) {
            setMaintenance(res.data.maintenanceMode);
          }
          setPublicMeta({
            whatsappNumber: res.data.whatsappNumber || "916204414757",
            email: res.data.email || "creativetanksteam@gmail.com",
          });
        }
      })
      .catch(() => {});
  }, []);

  // Recalculate price whenever relevant fields change
  useEffect(() => {
    async function fetchEstimate() {
      setLoadingEstimate(true);
      try {
        const res = await fetch("/api/pricing/estimate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            serviceCategory: service,
            selectedPackage,
            selectedFeatures,
            integrations: selectedIntegrations,
            timeline,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setEstimate(data.data);
        }
      } catch (err) {
        console.error("Estimate fetch error:", err);
      } finally {
        setLoadingEstimate(false);
      }
    }

    fetchEstimate();
  }, [service, selectedPackage, selectedFeatures, selectedIntegrations, timeline]);

  const toggleFeature = (feat: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const toggleIntegration = (item: string) => {
    setSelectedIntegrations((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.name || !contact.email || !contact.phone) {
      alert("Please provide your name, email, and phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          serviceCategory: service,
          selectedPackage,
          description,
          selectedFeatures,
          integrations: selectedIntegrations,
          budget,
          timeline,
          source: "builder",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessData(data);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#FF6B35", "#F59E0B", "#FFFFFF"],
        });
      } else {
        alert(data.error || "Failed to submit enquiry.");
      }
    } catch (err: any) {
      alert("Submission error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const copyEnquiryId = () => {
    if (!successData?.enquiryId) return;
    navigator.clipboard.writeText(successData.enquiryId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const servicesList = [
    { id: "website", label: "Website Development", icon: Laptop, starting: "₹1,399" },
    { id: "mobile", label: "Mobile App Development", icon: Smartphone, starting: "₹9,999" },
    { id: "ai", label: "AI & Machine Learning", icon: Cpu, starting: "₹14,999" },
    { id: "saas", label: "SaaS Development", icon: Cloud, starting: "₹19,999" },
    { id: "ecommerce", label: "E-Commerce Platform", icon: ShoppingCart, starting: "₹4,999" },
    { id: "ui/ux", label: "UI/UX & 3D Design", icon: PenTool, starting: "₹3,999" },
    { id: "custom", label: "Custom Software", icon: Grid, starting: "₹7,999" },
    { id: "automation", label: "Automation Solutions", icon: Bot, starting: "₹4,999" },
  ];

  const defaultFeaturesList = [
    { id: "admin-panel", label: "Admin CMS Dashboard", cost: "₹2,499", icon: Shield },
    { id: "user-auth", label: "User Authentication & Roles", cost: "₹1,499", icon: Key },
    { id: "payment-gateway", label: "Payment Gateway (Razorpay/Stripe)", cost: "₹1,999", icon: CreditCard },
    { id: "whatsapp-integration", label: "WhatsApp Lead Automation", cost: "₹499", icon: MessageSquare },
    { id: "seo-optimization", label: "Full On-Page SEO & Meta", cost: "₹999", icon: Sparkles },
    { id: "analytics-dashboard", label: "Analytics & Event Tracking", cost: "₹1,499", icon: Layers },
    { id: "ai-chatbot", label: "AI Chatbot / LLM Integration", cost: "₹3,499", icon: Bot },
    { id: "database-integration", label: "MongoDB / PostgreSQL Database", cost: "₹1,999", icon: Database },
  ];

  const ruleMap = new Map(dbRules.map((r: any) => [r.key, r]));
  const featuresList = defaultFeaturesList.map((f) => {
    const r = ruleMap.get(f.id);
    return r ? { ...f, label: r.name || f.label, cost: `₹${Number(r.basePrice).toLocaleString("en-IN")}` } : f;
  });

  const integrationsList = [
    { id: "whatsapp_api", label: ruleMap.get("whatsapp_api")?.name || "WhatsApp Cloud API" },
    { id: "razorpay", label: ruleMap.get("razorpay")?.name || "Razorpay Payments" },
    { id: "stripe", label: ruleMap.get("stripe")?.name || "Stripe International" },
    { id: "openai", label: ruleMap.get("openai")?.name || "OpenAI GPT-4o / Claude" },
    { id: "cloudinary", label: ruleMap.get("cloudinary")?.name || "Cloudinary CDN Media" },
    { id: "google_maps", label: ruleMap.get("google_maps")?.name || "Google Maps Geocoding" },
  ];

  const pkgMap = new Map(dbPackages.map((p: any) => [p.slug, p]));
  const packagesList = [
    {
      id: "starter",
      name: pkgMap.get("starter")?.name || "Starter",
      desc: pkgMap.get("starter")?.tagline || "Essential features, fast 3-5 day delivery",
    },
    {
      id: "professional",
      name: pkgMap.get("professional")?.name || "Professional",
      desc: pkgMap.get("professional")?.tagline || "Recommended for high conversions & CMS",
    },
    {
      id: "business",
      name: pkgMap.get("business")?.name || "Business",
      desc: pkgMap.get("business")?.tagline || "Full-stack web application with DB & Auth",
    },
    { id: "enterprise", name: "Enterprise / Custom", desc: "Tailored enterprise scope & architecture" },
  ];

  const stepTitles = [
    "Select Service",
    "Project Description",
    "Select Features",
    "Select Package",
    "Select Integrations",
    "Budget Range",
    "Timeline",
    "Contact Info",
    "Review & Submit",
  ];

  if (maintenance?.enabled) {
    return (
      <MaintenanceScreen
        title={maintenance.title}
        message={maintenance.message}
        email={publicMeta.email}
        whatsappNumber={publicMeta.whatsappNumber}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#08090D] text-white selection:bg-[#FF6B35] selection:text-white">
      <AnalyticsTracker eventType="builder_start" />
      <BackgroundCanvas3D />
      <Navbar />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-24">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FF6B35]/10 border border-[#FF6B35]/40 text-[#FF6B35] text-xs font-bold tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive 3D Project Configurator</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Build Your Custom Project.
          </h1>
          <p className="text-xs sm:text-base text-slate-300 max-w-xl mx-auto">
            Configure your technical scope in 9 smart steps. Watch your 3D architecture stack update
            in real-time with verified indicative server-side pricing.
          </p>
        </div>

        {/* Success Modal / Screen */}
        {successData ? (
          <div className="max-w-2xl mx-auto rounded-3xl bg-[#0E1015] border border-[#FF6B35]/50 p-6 sm:p-12 text-center space-y-6 shadow-2xl shadow-[#FF6B35]/20 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FF6B35]/20 border-2 border-[#FF6B35] flex items-center justify-center mx-auto text-[#FF6B35]">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-widest text-[#FF6B35]">
                Submission Confirmed
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                We&apos;ve Received Your Project Requirement!
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                Thank you, <span className="text-white font-bold">{contact.name}</span>. Our lead
                architects will review your requirements and get back within 2-4 hours.
              </p>
            </div>

            {/* Unique Enquiry ID Box */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between max-w-md mx-auto">
              <div className="text-left">
                <div className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">
                  Your Unique Enquiry ID
                </div>
                <div className="text-base sm:text-lg font-mono font-black text-[#FF6B35]">
                  {successData.enquiryId}
                </div>
              </div>
              <button
                onClick={copyEnquiryId}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-[#FF6B35] text-white transition-colors"
                title="Copy ID"
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Estimated Pricing Badge */}
            <div className="text-xs sm:text-sm text-slate-300">
              Indicative Server Estimate:{" "}
              <span className="text-white font-black text-base sm:text-lg">
                ₹{successData.estimatedPrice?.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Next Step Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
              <a
                href={generateWhatsAppLink("916204414757", {
                  enquiryId: successData.enquiryId,
                  name: contact.name,
                  serviceCategory: service,
                  selectedPackage,
                  estimatedPrice: successData.estimatedPrice,
                  budget,
                  timeline,
                })}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/30 transition-all hover:scale-105"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>Accelerate on WhatsApp</span>
              </a>

              <Link
                href="/"
                className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/10 text-white font-semibold text-xs border border-white/10 transition-colors text-center"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          /* Main 2-Column Builder Interface */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Multi-Step Interactive Form */}
            <div className="lg:col-span-8 rounded-3xl bg-[#0E1015]/90 border border-white/10 p-5 sm:p-8 lg:p-10 shadow-2xl relative">
              {/* Stepper Progress Bar */}
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
                  <span>
                    Step {step} of 9:{" "}
                    <strong className="text-white ml-1">{stepTitles[step - 1]}</strong>
                  </span>
                  <span className="text-[#FF6B35] font-mono font-bold">
                    {Math.round((step / 9) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] transition-all duration-300"
                    style={{ width: `${(step / 9) * 100}%` }}
                  />
                </div>
              </div>

              {/* STEP 1: Select Service */}
              {step === 1 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      1. What type of service do you need?
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Choose the primary category for your digital product.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {servicesList.map((item) => {
                      const Icon = item.icon;
                      const active = service === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setService(item.id)}
                          className={`p-3.5 sm:p-4 rounded-2xl border text-center flex flex-col items-center justify-between space-y-2.5 transition-all min-h-[110px] ${
                            active
                              ? "bg-[#FF6B35]/20 border-[#FF6B35] shadow-[0_0_20px_rgba(255,107,53,0.3)] scale-[1.02]"
                              : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300 hover:text-white"
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 sm:w-6 sm:h-6 ${
                              active ? "text-[#FF6B35]" : "text-slate-400"
                            }`}
                          />
                          <div>
                            <div className="text-xs font-bold leading-tight">{item.label}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-1">
                              From {item.starting}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: Project Description */}
              {step === 2 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      2. What do you want to build?
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Describe your vision, core user problems, target audience, or reference products.
                    </p>
                  </div>
                  <textarea
                    rows={6}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="E.g., We want to build an AI-powered logistics tracking dashboard with real-time alerts, client logins, and automated invoices..."
                    className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:border-[#FF6B35] focus:outline-none focus:ring-1 focus:ring-[#FF6B35]"
                  />
                </div>
              )}

              {/* STEP 3: Select Features */}
              {step === 3 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      3. Select required features & modules
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Tap modules to add or remove them from your 3D architecture stack.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {featuresList.map((item) => {
                      const Icon = item.icon;
                      const active = selectedFeatures.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleFeature(item.id)}
                          className={`p-3.5 rounded-2xl border cursor-pointer flex items-center justify-between transition-all min-h-[56px] select-none ${
                            active
                              ? "bg-[#FF6B35]/15 border-[#FF6B35]"
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`w-5 h-5 ${active ? "text-[#FF6B35]" : "text-slate-400"}`}
                            />
                            <div>
                              <div className="text-xs font-bold text-white">{item.label}</div>
                              <div className="text-[10px] text-slate-400">Add-on: {item.cost}</div>
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              active
                                ? "bg-[#FF6B35] border-[#FF6B35] text-white"
                                : "border-slate-500"
                            }`}
                          >
                            {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: Select Package */}
              {step === 4 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      4. Select base package tier
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Pick the delivery framework that matches your scale.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {packagesList.map((pkg) => {
                      const active = selectedPackage === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPackage(pkg.id)}
                          className={`p-4 sm:p-5 rounded-2xl border text-left transition-all ${
                            active
                              ? "bg-[#FF6B35]/20 border-[#FF6B35] shadow-[0_0_25px_rgba(255,107,53,0.3)]"
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white">{pkg.name}</span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#FF6B35]" />}
                          </div>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{pkg.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 5: Select Integrations */}
              {step === 5 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      5. Select external APIs & Integrations
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      We configure secure webhooks, environment keys, and official SDKs.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {integrationsList.map((item) => {
                      const active = selectedIntegrations.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleIntegration(item.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all min-h-[48px] ${
                            active
                              ? "bg-[#FF6B35]/20 border-[#FF6B35] text-white"
                              : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300"
                          }`}
                        >
                          <div className="text-xs font-semibold leading-tight">{item.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 6: Budget */}
              {step === 6 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      6. What is your estimated budget?
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Helps us recommend appropriate architectures and timelines.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      "Under ₹5,000",
                      "₹5,000–₹15,000",
                      "₹15,000–₹30,000",
                      "₹30,000–₹75,000",
                      "₹75,000+",
                      "Not decided",
                    ].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBudget(b)}
                        className={`p-4 rounded-2xl border text-center font-bold text-xs transition-all min-h-[50px] ${
                          budget === b
                            ? "bg-[#FF6B35] text-white border-[#FF6B35]"
                            : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 7: Timeline */}
              {step === 7 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      7. What is your target timeline?
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      We offer rush hackathon sprints and structured phased milestones.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { id: "urgent", label: "Urgent (Rush Delivery)" },
                      { id: "1-2-weeks", label: "Within 1-2 Weeks" },
                      { id: "1-month", label: "Within 1 Month" },
                      { id: "2-3-months", label: "Within 2-3 Months" },
                      { id: "flexible", label: "Flexible Timeline" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTimeline(t.id)}
                        className={`p-4 rounded-2xl border text-center font-semibold text-xs transition-all min-h-[50px] ${
                          timeline === t.id
                            ? "bg-[#FF6B35] text-white border-[#FF6B35]"
                            : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 8: Contact Information */}
              {step === 8 && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      8. Enter your contact details
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      We will attach your verified estimate to a unique enquiry ID.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contact.name}
                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                        placeholder="John Doe"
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
                        value={contact.email}
                        onChange={(e) => setContact({ ...contact, email: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        placeholder="+91 62044 14757"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        WhatsApp Number (Optional)
                      </label>
                      <input
                        type="tel"
                        value={contact.whatsapp}
                        onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })}
                        placeholder="Same as phone"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Company Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={contact.company}
                        onChange={(e) => setContact({ ...contact, company: e.target.value })}
                        placeholder="Acme Corp"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Reference Website / App URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={contact.referenceUrl}
                        onChange={(e) => setContact({ ...contact, referenceUrl: e.target.value })}
                        placeholder="https://example.com"
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-[#FF6B35] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 9: Summary & Submission */}
              {step === 9 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      9. Review your project blueprint
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Check your specifications before final submission to our engineering lead.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 text-xs">
                    <div>
                      <span className="text-slate-400">Service:</span>
                      <span className="block font-bold text-white capitalize">{service}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Package:</span>
                      <span className="block font-bold text-[#FF6B35] capitalize">
                        {selectedPackage}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Budget Range:</span>
                      <span className="block font-bold text-white">{budget}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Timeline:</span>
                      <span className="block font-bold text-white capitalize">{timeline}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <span className="text-xs text-slate-400">Selected Features & Addons:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedFeatures.map((f) => (
                        <span
                          key={f}
                          className="px-2.5 py-1 rounded-md bg-[#FF6B35]/20 text-[#FF6B35] text-[11px] font-semibold"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Desktop & Inline Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 sm:pt-8 border-t border-white/10 mt-6 sm:mt-8">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition-colors active:scale-95"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <div />
                )}

                {step < 9 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#FF6B35]/30 hover:scale-105 active:scale-95 transition-all"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-8 py-3 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF5514] text-white text-xs font-bold tracking-wider uppercase flex items-center gap-2 shadow-[0_0_25px_rgba(255,107,53,0.5)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <span>{submitting ? "Submitting..." : "Generate Project Blueprint"}</span>
                    <Sparkles className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: 3D Configurator Canvas & Live Server Pricing Card */}
            <div className="lg:col-span-4 space-y-6">
              {/* 3D Visual Architecture Canvas */}
              <div className="rounded-3xl bg-[#0E1015]/90 border border-white/10 p-4 sm:p-5 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono uppercase text-[#FF6B35] tracking-wider font-bold">
                    3D System Mesh
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <div className="h-[200px] sm:h-[260px] flex items-center justify-center">
                  <Configurator3D
                    service={service}
                    hasAuth={selectedFeatures.includes("user-auth")}
                    hasDb={selectedFeatures.includes("database-integration")}
                    hasAi={selectedFeatures.includes("ai-chatbot") || service === "ai"}
                    hasPayment={selectedFeatures.includes("payment-gateway")}
                    hasAdmin={selectedFeatures.includes("admin-panel")}
                  />
                </div>
                <div className="text-center text-[10px] text-slate-500 font-mono mt-1">
                  Dynamic 3D model reacting to your selected stack
                </div>
              </div>

              {/* Dynamic Server Estimate Card */}
              <div className="rounded-3xl bg-gradient-to-b from-[#12151E] to-[#0A0C11] border border-[#FF6B35]/40 p-5 sm:p-6 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase font-bold tracking-wider text-slate-400">
                    Live Server Estimate
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    Verified
                  </span>
                </div>

                <div className="border-b border-white/10 pb-4">
                  <div className="text-xs text-slate-400">Estimated Total</div>
                  <div className="text-2xl sm:text-3xl font-black text-[#FF6B35] tracking-tight">
                    {loadingEstimate
                      ? "Calculating..."
                      : `₹${estimate.estimatedPrice?.toLocaleString("en-IN")}`}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Est. Delivery: ~{estimate.estimatedDays} Days</span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Base Tier:</span>
                    <span>₹{estimate.basePrice?.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Feature Addons:</span>
                    <span>+₹{estimate.featuresTotal?.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">API Integrations:</span>
                    <span>+₹{estimate.integrationsTotal?.toLocaleString("en-IN")}</span>
                  </div>
                  {estimate.discount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-medium">
                      <span>Package Discount:</span>
                      <span>-₹{estimate.discount?.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>

                <p className="text-[10px] text-slate-500 italic leading-snug pt-1">
                  * Note: Estimate is indicative. Final commercial quote depends on detailed scope
                  verification.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
