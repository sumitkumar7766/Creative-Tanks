"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { achievementSchema } from "@/lib/validations/admin";
import { slugify } from "@/lib/utils";
import { useToast } from "./ToastContext";
import MediaPickerModal from "./MediaPickerModal";
import { ArrowLeft, Save, Loader2, Image as ImageIcon, Eye } from "lucide-react";

export default function AchievementForm({
  initialData,
  mode,
}: {
  initialData?: any;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<null | "certificateImage" | "certificates" | "eventPhotos">(null);

  const [lists, setLists] = useState({
    technologies: (initialData?.technologies || []).join(", "),
    teamMembers: (initialData?.teamMembers || []).join(", "),
    certificates: (initialData?.certificates || []).join("\n"),
    eventPhotos: (initialData?.eventPhotos || []).join("\n"),
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<any>({
    resolver: zodResolver(achievementSchema),
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      eventName: initialData?.eventName || "",
      organizer: initialData?.organizer || "",
      eventDate: initialData?.eventDate ? String(initialData.eventDate).slice(0, 10) : "",
      year: initialData?.year || 2026,
      position: initialData?.position || "Winner",
      prizeAmount: initialData?.prizeAmount || "",
      currency: initialData?.currency || "INR",
      category: initialData?.category || "winner",
      competitionTheme: initialData?.competitionTheme || "",
      problemStatement: initialData?.problemStatement || "",
      solutionSummary: initialData?.solutionSummary || "",
      innovationDetails: initialData?.innovationDetails || "",
      teamLeader: initialData?.teamLeader || "Sumit Kumar",
      certificateImage: initialData?.certificateImage || "",
      proofUrl: initialData?.proofUrl || "",
      linkedProject: initialData?.linkedProject || "",
      description: initialData?.description || "",
      seoTitle: initialData?.seoTitle || "",
      metaDescription: initialData?.metaDescription || "",
      status: initialData?.status || "published",
      featured: Boolean(initialData?.featured),
      isPublished: initialData?.isPublished ?? true,
      order: initialData?.order || 0,
    },
  });

  const titleVal = watch("title");
  useEffect(() => {
    if (mode === "create" && titleVal) {
      setValue("slug", slugify(titleVal));
    }
  }, [titleVal, mode, setValue]);

  const onSubmit = async (values: any) => {
    setSaving(true);
    try {
      const payload = {
        ...values,
        technologies: lists.technologies.split(",").map((x: string) => x.trim()).filter(Boolean),
        teamMembers: lists.teamMembers.split(",").map((x: string) => x.trim()).filter(Boolean),
        certificates: lists.certificates.split("\n").map((x: string) => x.trim()).filter(Boolean),
        eventPhotos: lists.eventPhotos.split("\n").map((x: string) => x.trim()).filter(Boolean),
      };

      const url =
        mode === "create"
          ? "/api/admin/achievements"
          : `/api/admin/achievements/${initialData._id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        showToast(mode === "create" ? "Achievement created!" : "Achievement updated!");
        router.push("/admin/achievements");
        router.refresh();
      } else {
        showToast(json.error || "Save failed", "error");
      }
    } catch {
      showToast("Network error", "error");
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
            onClick={() => router.push("/admin/achievements")}
            className="p-2 rounded-xl bg-[#121720] border border-[#242C38] text-[#8B96A5] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-[#F5F7FA]">
              {mode === "create" ? "Add Hackathon Achievement" : `Edit: ${initialData?.title}`}
            </h1>
            <p className="text-xs text-[#8B96A5]">
              Record verified hackathon wins, certificates, and event proof.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {mode === "edit" && initialData?.slug && (
            <a
              href={`/achievements/${initialData.slug}`}
              target="_blank"
              className="px-3.5 py-2 rounded-xl bg-[#121720] border border-[#242C38] text-xs font-semibold text-[#F5F7FA] flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 text-[#FF6B2C]" />
              <span>Preview</span>
            </a>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-[#FF6B2C] hover:bg-[#FF9B45] text-white text-xs font-bold flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{mode === "create" ? "Publish Achievement" : "Save Changes"}</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#121720] border border-[#242C38] p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Achievement Title *</label>
            <input {...register("title")} className={inputCls} />
            {errors.title && <p className="text-[11px] text-red-400 mt-1">{String(errors.title.message)}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">URL Slug *</label>
            <input {...register("slug")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Event Name *</label>
            <input {...register("eventName")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Organizer *</label>
            <input {...register("organizer")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Position / Honor *</label>
            <select {...register("position")} className={inputCls}>
              <option value="Winner">Winner</option>
              <option value="1st Place Winner">First Place</option>
              <option value="Second Place">Second Place</option>
              <option value="Third Place">Third Place</option>
              <option value="Runner-Up">Runner-Up</option>
              <option value="Finalist">Finalist</option>
              <option value="Grand Finalist">Grand Finalist</option>
              <option value="Top Rank">Top Rank</option>
              <option value="Special Recognition">Special Recognition</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Category</label>
            <select {...register("category")} className={inputCls}>
              <option value="winner">Hackathon Winner</option>
              <option value="grand_finalist">Grand Finalist</option>
              <option value="runner_up">Runner-Up</option>
              <option value="top_rank">Top Rank</option>
              <option value="innovation_award">Innovation Award</option>
              <option value="recognition">Recognition</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Year *</label>
            <input type="number" {...register("year")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Event Date</label>
            <input type="date" {...register("eventDate")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Prize Amount</label>
            <input {...register("prizeAmount")} className={inputCls} placeholder="e.g. ₹50,000 + Trophy" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Competition Theme</label>
            <input {...register("competitionTheme")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Team Leader *</label>
            <input {...register("teamLeader")} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Team Members (comma separated)</label>
            <input
              value={lists.teamMembers}
              onChange={(e) => setLists({ ...lists, teamMembers: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Technologies (comma separated)</label>
            <input
              value={lists.technologies}
              onChange={(e) => setLists({ ...lists, technologies: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Description *</label>
            <textarea {...register("description")} rows={3} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Problem Statement *</label>
            <textarea {...register("problemStatement")} rows={3} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Solution Summary *</label>
            <textarea {...register("solutionSummary")} rows={3} className={inputCls} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Innovation Details</label>
            <textarea {...register("innovationDetails")} rows={2} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Primary Certificate URL</label>
            <div className="flex gap-2">
              <input {...register("certificateImage")} className={inputCls} />
              <button
                type="button"
                onClick={() => setMediaTarget("certificateImage")}
                className="px-3 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold text-[#FF6B2C] shrink-0 flex items-center gap-1"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Pick
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Official Proof URL</label>
            <input {...register("proofUrl")} className={inputCls} placeholder="https://..." />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Additional Certificates (Multiple Images)</label>
            <textarea
              rows={3}
              value={lists.certificates}
              onChange={(e) => setLists({ ...lists, certificates: e.target.value })}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => setMediaTarget("certificates")}
              className="mt-1.5 px-3 py-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] text-[11px] font-semibold text-[#FF6B2C] hover:border-[#FF6B2C]/60"
            >
              + Upload / Pick Multiple Certificates
            </button>
            {lists.certificates.trim() && (
              <div className="mt-2 flex flex-wrap gap-2">
                {lists.certificates
                  .split("\n")
                  .map((u: string) => u.trim())
                  .filter(Boolean)
                  .map((u: string, i: number) => (
                    <div key={i} className="relative w-16 h-12 rounded-lg overflow-hidden border border-[#242C38]">
                      <img src={u} alt={`Cert ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setLists((prev) => ({
                            ...prev,
                            certificates: prev.certificates
                              .split("\n")
                              .filter((_: string, idx: number) => idx !== i)
                              .join("\n"),
                          }))
                        }
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/80 text-white text-[10px] leading-none flex items-center justify-center"
                        title="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Event Winning Photos (Multiple Images)</label>
            <textarea
              rows={3}
              value={lists.eventPhotos}
              onChange={(e) => setLists({ ...lists, eventPhotos: e.target.value })}
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => setMediaTarget("eventPhotos")}
              className="mt-1.5 px-3 py-1.5 rounded-lg bg-[#0D1016] border border-[#242C38] text-[11px] font-semibold text-[#FF6B2C] hover:border-[#FF6B2C]/60"
            >
              + Upload / Pick Multiple Event Photos
            </button>
            {lists.eventPhotos.trim() && (
              <div className="mt-2 flex flex-wrap gap-2">
                {lists.eventPhotos
                  .split("\n")
                  .map((u: string) => u.trim())
                  .filter(Boolean)
                  .map((u: string, i: number) => (
                    <div key={i} className="relative w-16 h-12 rounded-lg overflow-hidden border border-[#242C38]">
                      <img src={u} alt={`Event ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setLists((prev) => ({
                            ...prev,
                            eventPhotos: prev.eventPhotos
                              .split("\n")
                              .filter((_: string, idx: number) => idx !== i)
                              .join("\n"),
                          }))
                        }
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/80 text-white text-[10px] leading-none flex items-center justify-center"
                        title="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select {...register("status")} className={inputCls}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Display Order</label>
            <input type="number" {...register("order")} className={inputCls} />
          </div>
          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("isPublished")} className="accent-[#FF6B2C]" />
              <span>Published Publicly</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" {...register("featured")} className="accent-[#FF6B2C]" />
              <span>Featured Achievement</span>
            </label>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        folder="creative-tanks/achievements"
        multiple={mediaTarget === "certificates" || mediaTarget === "eventPhotos"}
        onSelect={(url) => {
          if (mediaTarget === "certificateImage") {
            setValue("certificateImage", url);
          } else if (mediaTarget === "certificates") {
            setLists((prev) => ({
              ...prev,
              certificates: prev.certificates ? `${prev.certificates}\n${url}` : url,
            }));
          } else if (mediaTarget === "eventPhotos") {
            setLists((prev) => ({
              ...prev,
              eventPhotos: prev.eventPhotos ? `${prev.eventPhotos}\n${url}` : url,
            }));
          }
        }}
        onClose={() => setMediaTarget(null)}
      />
    </form>
  );
}
