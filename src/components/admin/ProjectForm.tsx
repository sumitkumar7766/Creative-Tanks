"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectSchema } from "@/lib/validations/admin";
import { slugify } from "@/lib/utils";
import { useToast } from "./ToastContext";
import MediaPickerModal from "./MediaPickerModal";
import {
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Trash2,
  Eye,
  Send,
  Loader2,
} from "lucide-react";

interface ProjectFormProps {
  initialData?: any;
  mode: "create" | "edit";
}

export default function ProjectForm({ initialData, mode }: ProjectFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("basic");
  const [saving, setSaving] = useState(false);
  const [mediaField, setMediaField] = useState<string | null>(null);

  const [techStrings, setTechStrings] = useState({
    technologies: (initialData?.technologies || []).join(", "),
    frontendTech: (initialData?.frontendTech || []).join(", "),
    backendTech: (initialData?.backendTech || []).join(", "),
    databaseTech: (initialData?.databaseTech || []).join(", "),
    cloudHosting: (initialData?.cloudHosting || []).join(", "),
    apis: (initialData?.apis || []).join(", "),
    tools: (initialData?.tools || []).join(", "),
    features: (initialData?.features || []).join("\n"),
    gallery: (initialData?.gallery || []).join("\n"),
    screenshots: (initialData?.screenshots || []).join("\n"),
  });

  const [metrics, setMetrics] = useState<{ label: string; value: string }[]>(
    initialData?.metrics || [{ label: "", value: "" }]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<any>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      tagline: initialData?.tagline || "",
      category: initialData?.category || "client",
      projectType: initialData?.projectType || "client_project",
      industry: initialData?.industry || "Technology",
      status: initialData?.status || "live",
      visibility: initialData?.visibility || "public",
      publishStatus: initialData?.publishStatus || "published",
      featured: Boolean(initialData?.featured),
      showOnHomepage: initialData?.showOnHomepage ?? true,
      order: initialData?.order || 0,
      coverImage: initialData?.coverImage || "",
      thumbnail: initialData?.thumbnail || "",
      logo: initialData?.logo || "",
      demoVideo: initialData?.demoVideo || "",
      architectureDiagram: initialData?.architectureDiagram || "",
      shortOverview: initialData?.shortOverview || "",
      detailedOverview: initialData?.detailedOverview || "",
      problemStatement: initialData?.problemStatement || "",
      challenges: initialData?.challenges || "",
      solution: initialData?.solution || "",
      developmentProcess: initialData?.developmentProcess || "",
      results: initialData?.results || "",
      lessonsLearned: initialData?.lessonsLearned || "",
      clientName: initialData?.clientName || "",
      clientIndustry: initialData?.clientIndustry || "",
      clientInfo: initialData?.clientInfo || "",
      clientLogo: initialData?.clientLogo || "",
      clientTestimonial: initialData?.clientTestimonial || "",
      liveUrl: initialData?.liveUrl || "",
      demoUrl: initialData?.demoUrl || "",
      githubUrl: initialData?.githubUrl || "",
      proofUrl: initialData?.proofUrl || "",
      deliveryTimeline: initialData?.deliveryTimeline || "",
      seoTitle: initialData?.seoTitle || "",
      metaDescription: initialData?.metaDescription || "",
      ogImage: initialData?.ogImage || "",
      canonicalUrl: initialData?.canonicalUrl || "",
    },
  });

  const titleValue = watch("title");
  const coverImageValue = watch("coverImage");

  // Auto-generate slug on create
  useEffect(() => {
    if (mode === "create" && titleValue) {
      setValue("slug", slugify(titleValue));
    }
  }, [titleValue, mode, setValue]);

  // Warn on leaving unsaved form
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !saving) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty, saving]);

  const splitCsv = (s: string) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  const splitLines = (s: string) =>
    s
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

  const onSubmit = async (values: any, overridePublish?: "draft" | "published") => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        publishStatus: overridePublish || values.publishStatus,
        technologies: splitCsv(techStrings.technologies),
        frontendTech: splitCsv(techStrings.frontendTech),
        backendTech: splitCsv(techStrings.backendTech),
        databaseTech: splitCsv(techStrings.databaseTech),
        cloudHosting: splitCsv(techStrings.cloudHosting),
        apis: splitCsv(techStrings.apis),
        tools: splitCsv(techStrings.tools),
        features: splitLines(techStrings.features),
        gallery: splitLines(techStrings.gallery),
        screenshots: splitLines(techStrings.screenshots),
        metrics: metrics.filter((m) => m.label.trim() && m.value.trim()),
      };

      const url =
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${initialData._id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (json.success) {
        showToast(
          overridePublish === "draft"
            ? "Project saved as draft!"
            : mode === "create"
            ? "Project created successfully!"
            : "Project updated successfully!"
        );
        router.push("/admin/projects");
        router.refresh();
      } else {
        showToast(json.error || "Failed to save project", "error");
      }
    } catch {
      showToast("Network error while saving project", "error");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "basic", label: "Basic Info" },
    { id: "media", label: "Branding & Media" },
    { id: "tech", label: "Technical Stack" },
    { id: "casestudy", label: "Case Study" },
    { id: "client", label: "Links & Client" },
    { id: "seo", label: "Publishing & SEO" },
  ];

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v))} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/projects")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#F5F7FA]">
              {mode === "create" ? "Create Project" : `Edit: ${initialData?.title}`}
            </h1>
            <p className="text-xs text-[#8B96A5]">
              Full portfolio & case study editor synced directly with MongoDB
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "edit" && initialData?.slug && (
            <a
              href={`/projects/${initialData.slug}`}
              target="_blank"
              className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold text-[#F5F7FA] hover:border-[#FF6B2C] flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#FF6B2C]" />
              <span>Preview</span>
            </a>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={handleSubmit((v) => onSubmit(v, "draft"))}
            className="px-4 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-bold text-[#F5F7FA] hover:bg-white/5"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{mode === "create" ? "Publish Project" : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#242C38]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition-colors ${
              activeTab === t.id
                ? "bg-[#121720] text-[#FF6B2C] border border-b-0 border-[#242C38]"
                : "text-[#8B96A5] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        {activeTab === "basic" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Project Name *</label>
              <input {...register("title")} className={inputCls} placeholder="e.g. Gaonly Platform" />
              {errors.title && (
                <p className="text-[11px] text-red-400 mt-1">{String(errors.title.message)}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">URL Slug *</label>
              <input {...register("slug")} className={inputCls} placeholder="gaonly-platform" />
              {errors.slug && (
                <p className="text-[11px] text-red-400 mt-1">{String(errors.slug.message)}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Tagline</label>
              <input {...register("tagline")} className={inputCls} placeholder="Short punchy tagline" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Category</label>
              <select {...register("category")} className={inputCls}>
                <option value="client">Client Project</option>
                <option value="product">Own Product</option>
                <option value="real_world">Real-World Implementation</option>
                <option value="innovation">Innovation Project</option>
                <option value="hackathon">Hackathon Build</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Project Type</label>
              <select {...register("projectType")} className={inputCls}>
                <option value="client_project">Client Project</option>
                <option value="own_product">Own Product</option>
                <option value="real_world">Real-World Implementation</option>
                <option value="innovation">Innovation Project</option>
                <option value="hackathon">Hackathon Project</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Industry *</label>
              <input {...register("industry")} className={inputCls} placeholder="Agritech, PropTech, SaaS..." />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Status</label>
              <select {...register("status")} className={inputCls}>
                <option value="live">Live</option>
                <option value="delivered">Successfully Delivered</option>
                <option value="in_development">In Development</option>
                <option value="prototype">Prototype</option>
                <option value="maintenance">Maintenance</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Short Description *</label>
              <textarea {...register("shortOverview")} rows={2} className={inputCls} />
              {errors.shortOverview && (
                <p className="text-[11px] text-red-400 mt-1">{String(errors.shortOverview.message)}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Detailed Overview *</label>
              <textarea {...register("detailedOverview")} rows={5} className={inputCls} />
              {errors.detailedOverview && (
                <p className="text-[11px] text-red-400 mt-1">{String(errors.detailedOverview.message)}</p>
              )}
            </div>
          </div>
        )}

        {activeTab === "media" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Cover Image URL *</label>
                <div className="flex gap-2">
                  <input {...register("coverImage")} className={inputCls} placeholder="https://..." />
                  <button
                    type="button"
                    onClick={() => setMediaField("coverImage")}
                    className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0 flex items-center gap-1"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Pick</span>
                  </button>
                </div>
                {coverImageValue && (
                  <img
                    src={coverImageValue}
                    alt="Cover preview"
                    className="mt-2 h-28 w-full object-cover rounded-xl border border-[#242C38]"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Thumbnail URL</label>
                <div className="flex gap-2">
                  <input {...register("thumbnail")} className={inputCls} placeholder="Optional thumbnail" />
                  <button
                    type="button"
                    onClick={() => setMediaField("thumbnail")}
                    className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0"
                  >
                    Pick
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Project Logo URL</label>
                <input {...register("logo")} className={inputCls} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Demo Video URL</label>
                <input {...register("demoVideo")} className={inputCls} />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">
                  Architecture Diagram URL
                </label>
                <div className="flex gap-2">
                  <input {...register("architectureDiagram")} className={inputCls} />
                  <button
                    type="button"
                    onClick={() => setMediaField("architectureDiagram")}
                    className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0"
                  >
                    Pick
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">
                  Gallery URLs (one per line)
                </label>
                <textarea
                  rows={4}
                  value={techStrings.gallery}
                  onChange={(e) => setTechStrings({ ...techStrings, gallery: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">
                  Screenshots URLs (one per line)
                </label>
                <textarea
                  rows={4}
                  value={techStrings.screenshots}
                  onChange={(e) => setTechStrings({ ...techStrings, screenshots: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "tech" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">
                Primary Technologies (comma separated)
              </label>
              <input
                value={techStrings.technologies}
                onChange={(e) => setTechStrings({ ...techStrings, technologies: e.target.value })}
                className={inputCls}
                placeholder="Next.js, TypeScript, MongoDB, Three.js"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Frontend Tech</label>
              <input
                value={techStrings.frontendTech}
                onChange={(e) => setTechStrings({ ...techStrings, frontendTech: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Backend Tech</label>
              <input
                value={techStrings.backendTech}
                onChange={(e) => setTechStrings({ ...techStrings, backendTech: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Database</label>
              <input
                value={techStrings.databaseTech}
                onChange={(e) => setTechStrings({ ...techStrings, databaseTech: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Cloud / Hosting</label>
              <input
                value={techStrings.cloudHosting}
                onChange={(e) => setTechStrings({ ...techStrings, cloudHosting: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">APIs Used</label>
              <input
                value={techStrings.apis}
                onChange={(e) => setTechStrings({ ...techStrings, apis: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Tools</label>
              <input
                value={techStrings.tools}
                onChange={(e) => setTechStrings({ ...techStrings, tools: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {activeTab === "casestudy" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Problem Statement</label>
                <textarea {...register("problemStatement")} rows={3} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Challenges</label>
                <textarea {...register("challenges")} rows={3} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Our Solution</label>
                <textarea {...register("solution")} rows={3} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Development Process</label>
                <textarea {...register("developmentProcess")} rows={3} className={inputCls} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">
                  Key Features (one per line)
                </label>
                <textarea
                  rows={4}
                  value={techStrings.features}
                  onChange={(e) => setTechStrings({ ...techStrings, features: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Results & Impact</label>
                <textarea {...register("results")} rows={2} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Lessons Learned</label>
                <textarea {...register("lessonsLearned")} rows={2} className={inputCls} />
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#F5F7FA]">Outcome Metrics</label>
                <button
                  type="button"
                  onClick={() => setMetrics([...metrics, { label: "", value: "" }])}
                  className="text-xs text-[#FF6B2C] font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Metric
                </button>
              </div>
              {metrics.map((m, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    value={m.label}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx].label = e.target.value;
                      setMetrics(next);
                    }}
                    placeholder="Metric label (e.g. Active Users)"
                    className={inputCls}
                  />
                  <input
                    value={m.value}
                    onChange={(e) => {
                      const next = [...metrics];
                      next[idx].value = e.target.value;
                      setMetrics(next);
                    }}
                    placeholder="Value (e.g. 15,000+)"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => setMetrics(metrics.filter((_, i) => i !== idx))}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "client" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Client Name</label>
              <input {...register("clientName")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Client Industry</label>
              <input {...register("clientIndustry")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Delivery Timeline</label>
              <input {...register("deliveryTimeline")} className={inputCls} placeholder="e.g. 4 Weeks" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Live Website URL</label>
              <input {...register("liveUrl")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Public Demo URL</label>
              <input {...register("demoUrl")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Public GitHub URL</label>
              <input {...register("githubUrl")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Official Proof URL</label>
              <input {...register("proofUrl")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Client Info Summary</label>
              <input {...register("clientInfo")} className={inputCls} />
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Visibility</label>
              <select {...register("visibility")} className={inputCls}>
                <option value="public">Public</option>
                <option value="partial">Partially Public</option>
                <option value="private">Private (Confidential)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Publication Status</label>
              <select {...register("publishStatus")} className={inputCls}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Display Order</label>
              <input type="number" {...register("order")} className={inputCls} />
            </div>
            <div className="flex items-center gap-6 pt-5">
              <label className="flex items-center gap-2 text-xs text-[#F5F7FA] cursor-pointer">
                <input type="checkbox" {...register("featured")} className="accent-[#FF6B2C]" />
                <span>Featured Project</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-[#F5F7FA] cursor-pointer">
                <input type="checkbox" {...register("showOnHomepage")} className="accent-[#FF6B2C]" />
                <span>Show on Homepage</span>
              </label>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">SEO Title</label>
              <input {...register("seoTitle")} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Canonical URL</label>
              <input {...register("canonicalUrl")} className={inputCls} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#F5F7FA] mb-1">Meta Description</label>
              <textarea {...register("metaDescription")} rows={3} className={inputCls} />
            </div>
          </div>
        )}
      </div>

      <MediaPickerModal
        open={Boolean(mediaField)}
        folder="creative-tanks/projects"
        onSelect={(url) => {
          if (mediaField) setValue(mediaField, url, { shouldDirty: true });
        }}
        onClose={() => setMediaField(null)}
      />
    </form>
  );
}
