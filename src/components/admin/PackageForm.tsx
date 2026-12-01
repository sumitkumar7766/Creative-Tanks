"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { packageSchema } from "@/lib/validations/admin";
import { slugify } from "@/lib/utils";
import { useToast } from "./ToastContext";
import { ArrowLeft, Save, Loader2 } from "lucide-react";

export default function PackageForm({
  initialData,
  mode,
}: {
  initialData?: any;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [lists, setLists] = useState({
    features: (initialData?.features || []).join("\n"),
    featureLimits: (initialData?.featureLimits || []).join("\n"),
    optionalFeatures: (initialData?.optionalFeatures || []).join("\n"),
    notIncluded: (initialData?.notIncluded || []).join("\n"),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      packageType: initialData?.packageType || "starter",
      serviceCategory: initialData?.serviceCategory || "website",
      tagline: initialData?.tagline || "",
      description: initialData?.description || "",
      price: initialData?.price ?? 1399,
      discountPrice: initialData?.discountPrice ?? undefined,
      priceDisplay: initialData?.priceDisplay || "",
      currency: initialData?.currency || "INR",
      billingType: initialData?.billingType || "one-time",
      deliveryTime: initialData?.deliveryTime || "3-7 Days",
      revisionLimits: initialData?.revisionLimits || "Unlimited",
      supportDuration: initialData?.supportDuration || "30 Days",
      isFeatured: Boolean(initialData?.isFeatured),
      isVisible: initialData?.isVisible ?? true,
      isActive: initialData?.isActive ?? true,
      order: initialData?.order || 0,
    },
  });

  const nameVal = watch("name");
  useEffect(() => {
    if (mode === "create" && nameVal) setValue("slug", slugify(nameVal));
  }, [nameVal, mode, setValue]);

  const splitLines = (s: string) =>
    s
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);

  const onSubmit = async (values: any) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,
        features: splitLines(lists.features),
        featureLimits: splitLines(lists.featureLimits),
        optionalFeatures: splitLines(lists.optionalFeatures),
        notIncluded: splitLines(lists.notIncluded),
      };
      const url =
        mode === "create" ? "/api/admin/packages" : `/api/admin/packages/${initialData._id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        showToast(mode === "create" ? "Package created!" : "Package updated!");
        router.push("/admin/packages");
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/packages")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#F5F7FA]">
              {mode === "create" ? "Create Pricing Package" : `Edit: ${initialData?.name}`}
            </h1>
            <p className="text-xs text-[#8B96A5]">
              Changes immediately update `/pricing`, Homepage, and server price estimates
            </p>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
          <span>{mode === "create" ? "Create Package" : "Save Package"}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Package Name *</label>
            <input {...register("name")} className={inputCls} />
            {errors.name && <p className="text-[11px] text-red-400 mt-1">{String(errors.name.message)}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Slug *</label>
            <input {...register("slug")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Package Tier Type</label>
            <select {...register("packageType")} className={inputCls}>
              <option value="starter">Starter</option>
              <option value="professional">Professional</option>
              <option value="business">Business</option>
              <option value="enterprise">Enterprise</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Associated Service</label>
            <select {...register("serviceCategory")} className={inputCls}>
              <option value="website">Website Development</option>
              <option value="mobile">Mobile App</option>
              <option value="ai">AI & ML</option>
              <option value="saas">SaaS</option>
              <option value="ecommerce">E-commerce</option>
              <option value="custom">Custom Solution</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Base Price (₹) *</label>
            <input type="number" {...register("price")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Strikethrough / Original Price (₹)</label>
            <input type="number" {...register("discountPrice")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Custom Price Display (Optional)</label>
            <input {...register("priceDisplay")} className={inputCls} placeholder="e.g. Custom Quote" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Billing Type</label>
            <select {...register("billingType")} className={inputCls}>
              <option value="one-time">One-Time</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Time</label>
            <input {...register("deliveryTime")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Revision Limits</label>
            <input {...register("revisionLimits")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Support Duration</label>
            <input {...register("supportDuration")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Display Order</label>
            <input type="number" {...register("order")} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Tagline</label>
            <input {...register("tagline")} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Description *</label>
            <textarea {...register("description")} rows={2} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Included Features (one per line)</label>
            <textarea
              rows={5}
              value={lists.features}
              onChange={(e) => setLists({ ...lists, features: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Not Included / Limits (one per line)</label>
            <textarea
              rows={5}
              value={lists.notIncluded}
              onChange={(e) => setLists({ ...lists, notIncluded: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("isVisible")} className="accent-[#FF6B2C]" />
              <span>Visible on Public Pricing Page</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("isActive")} className="accent-[#FF6B2C]" />
              <span>Active for Server Calculations</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("isFeatured")} className="accent-[#FF6B2C]" />
              <span>Featured / Popular Badge</span>
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
