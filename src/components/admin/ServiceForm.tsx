"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceSchema } from "@/lib/validations/admin";
import { slugify } from "@/lib/utils";
import { useToast } from "./ToastContext";
import MediaPickerModal from "./MediaPickerModal";
import { ArrowLeft, Save, Loader2, Plus, Trash2, Image as ImageIcon } from "lucide-react";

export default function ServiceForm({
  initialData,
  mode,
}: {
  initialData?: any;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [lists, setLists] = useState({
    keyBenefits: (initialData?.keyBenefits || []).join("\n"),
    features: (initialData?.features || []).join("\n"),
    technologies: (initialData?.technologies || []).join(", "),
    useCases: (initialData?.useCases || []).join("\n"),
  });

  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>(
    initialData?.faqs || [{ question: "", answer: "" }]
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      icon: initialData?.icon || "Laptop",
      category: initialData?.category || "Web Engineering",
      shortDescription: initialData?.shortDescription || "",
      fullDescription: initialData?.fullDescription || "",
      bannerImage: initialData?.bannerImage || "",
      startingPrice: initialData?.startingPrice ?? 1399,
      priceDisplayLabel: initialData?.priceDisplayLabel || "",
      deliveryTimeline: initialData?.deliveryTimeline || "3-5 Days",
      seoTitle: initialData?.seoTitle || "",
      metaDescription: initialData?.metaDescription || "",
      featured: Boolean(initialData?.featured),
      isPublished: initialData?.isPublished ?? true,
      order: initialData?.order || 0,
    },
  });

  const titleVal = watch("title");
  useEffect(() => {
    if (mode === "create" && titleVal) setValue("slug", slugify(titleVal));
  }, [titleVal, mode, setValue]);

  const onSubmit = async (values: any) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        keyBenefits: lists.keyBenefits.split("\n").map((x: string) => x.trim()).filter(Boolean),
        features: lists.features.split("\n").map((x: string) => x.trim()).filter(Boolean),
        technologies: lists.technologies.split(",").map((x: string) => x.trim()).filter(Boolean),
        useCases: lists.useCases.split("\n").map((x: string) => x.trim()).filter(Boolean),
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      };
      const url =
        mode === "create" ? "/api/admin/services" : `/api/admin/services/${initialData._id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        showToast(mode === "create" ? "Service created!" : "Service updated!");
        router.push("/admin/services");
        router.refresh();
      } else {
        showToast(json.error || "Save failed", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-[#F5F7FA] focus:border-[#FF6B2C] focus:outline-none";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/services")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#F5F7FA]">
              {mode === "create" ? "Create Service" : `Edit: ${initialData?.title}`}
            </h1>
            <p className="text-xs text-[#8B96A5]">Configure service catalog, starting price, and FAQs</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{mode === "create" ? "Create Service" : "Save Changes"}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Service Name *</label>
            <input {...register("title")} className={inputCls} />
            {errors.title && <p className="text-[11px] text-red-400 mt-1">{String(errors.title.message)}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Slug *</label>
            <input {...register("slug")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category *</label>
            <input {...register("category")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Starting Price (₹) *</label>
            <input type="number" {...register("startingPrice")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Price Display Label</label>
            <input {...register("priceDisplayLabel")} className={inputCls} placeholder="e.g. From ₹1,399" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Estimated Delivery</label>
            <input {...register("deliveryTimeline")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Icon Key (Lucide)</label>
            <input {...register("icon")} className={inputCls} placeholder="Laptop, Smartphone, Cpu, Cloud" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Banner Image URL</label>
            <div className="flex gap-2">
              <input {...register("bannerImage")} className={inputCls} />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0 flex items-center gap-1"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Pick
              </button>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Short Description *</label>
            <textarea {...register("shortDescription")} rows={2} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Detailed Description *</label>
            <textarea {...register("fullDescription")} rows={4} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Key Benefits (one per line)</label>
            <textarea
              rows={4}
              value={lists.keyBenefits}
              onChange={(e) => setLists({ ...lists, keyBenefits: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Features (one per line)</label>
            <textarea
              rows={4}
              value={lists.features}
              onChange={(e) => setLists({ ...lists, features: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Technologies (comma separated)</label>
            <input
              value={lists.technologies}
              onChange={(e) => setLists({ ...lists, technologies: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Use Cases (one per line)</label>
            <textarea
              rows={2}
              value={lists.useCases}
              onChange={(e) => setLists({ ...lists, useCases: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Display Order</label>
            <input type="number" {...register("order")} className={inputCls} />
          </div>
          <div className="flex items-center gap-6 pt-5">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("isPublished")} className="accent-[#FF6B2C]" />
              <span>Published</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("featured")} className="accent-[#FF6B2C]" />
              <span>Featured</span>
            </label>
          </div>
        </div>

        {/* Dynamic FAQs */}
        <div className="pt-4 border-t border-[#242C38] space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#F5F7FA]">Service FAQs</label>
            <button
              type="button"
              onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
              className="text-xs text-[#FF6B2C] font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add FAQ
            </button>
          </div>
          {faqs.map((faq, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
              <input
                value={faq.question}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx].question = e.target.value;
                  setFaqs(next);
                }}
                placeholder="Question"
                className={`${inputCls} sm:col-span-5`}
              />
              <input
                value={faq.answer}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx].answer = e.target.value;
                  setFaqs(next);
                }}
                placeholder="Answer"
                className={`${inputCls} sm:col-span-6`}
              />
              <button
                type="button"
                onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                className="p-2.5 text-red-400 hover:bg-red-500/10 rounded-xl sm:col-span-1"
              >
                <Trash2 className="w-4 h-4 mx-auto" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        folder="creative-tanks/services"
        onSelect={(url) => setValue("bannerImage", url)}
        onClose={() => setMediaOpen(false)}
      />
    </form>
  );
}
