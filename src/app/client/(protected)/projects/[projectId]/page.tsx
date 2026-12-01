"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import ClientProjectNav from "@/components/client/ClientProjectNav";
import { CheckCircle2, Star, Users, ShieldCheck, AlertTriangle, ExternalLink } from "lucide-react";

const PHASES = ["Requirements", "Design", "Development", "Testing", "Deployment"];

function resolvePhaseIndex(agencyStatus: string) {
  if (!agencyStatus) return 0;
  if (["Project Initiated", "Requirements Gathering", "Planning"].includes(agencyStatus)) return 0;
  if (["UI/UX Design", "Design Review"].includes(agencyStatus)) return 1;
  if (["Development", "Frontend Development", "Backend Development", "Integration"].includes(agencyStatus)) return 2;
  if (["Testing", "Quality Assurance", "Client Review", "Revision"].includes(agencyStatus)) return 3;
  return 4;
}

export default function ClientProjectOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deliveryForm, setDeliveryForm] = useState({
    decision: "Project Delivered Successfully",
    feedback: "",
  });
  const [deliverySaving, setDeliverySaving] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    designation: "Founder / Client",
    testimonial: "",
    recommendation: "Yes",
    categoryRatings: {
      communication: 5,
      qualityOfWork: 5,
      timelyDelivery: 5,
      professionalism: 5,
      technicalExecution: 5,
      overallSatisfaction: 5,
    },
    displayPermissions: {
      showName: true,
      showCompany: true,
      showAvatar: true,
      showProject: true,
    },
  });
  const [reviewMsg, setReviewMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/client/projects/${projectId}`);
      const j = await res.json();
      if (j.success) setData(j.data);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const submitDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeliverySaving(true);
    await fetch(`/api/client/projects/${projectId}/delivery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(deliveryForm),
    });
    setDeliverySaving(false);
    load();
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewMsg("");
    const res = await fetch(`/api/client/projects/${projectId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewForm),
    });
    const j = await res.json();
    setReviewMsg(j.success ? j.message : j.error || "Failed to submit review");
    if (j.success) load();
  };

  if (loading) return <div className="p-6 text-xs text-[#8B96A5]">Loading project details...</div>;
  if (!data?.project) return <div className="p-6 text-xs text-red-400">Project not accessible.</div>;

  const { project, milestones, updates, existingReview } = data;
  const activePhase = resolvePhaseIndex(project.agencyStatus);
  const canConfirmDelivery =
    project.agencyStatus === "Delivered — Awaiting Client Review" || project.agencyStatus === "Final Delivery";
  const canReview =
    (project.reviewEligible || project.agencyStatus === "Completed") && !existingReview;

  return (
    <div className="space-y-6">
      <ClientProjectNav projectId={projectId} />

      {/* Header */}
      <div className="p-6 rounded-2xl bg-[#121720] border border-[#242C38] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FF6B2C]/15 text-[#FF6B2C] text-[10px] font-bold uppercase">
              {project.agencyStatus}
            </span>
            <h1 className="text-2xl font-black mt-1">{project.title}</h1>
            <p className="text-xs text-[#8B96A5] mt-1">
              PM: {project.projectManagerName || "Assigned Lead"} • Last Updated:{" "}
              {project.lastProgressUpdate
                ? new Date(project.lastProgressUpdate).toLocaleString()
                : new Date(project.updatedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-[#0D1016] border border-[#242C38] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Live Preview <ExternalLink className="w-3.5 h-3.5 text-[#FF6B2C]" />
              </a>
            )}
            <Link
              href={`/client/projects/${projectId}/feedback`}
              className="px-3.5 py-2 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
            >
              Submit Feedback
            </Link>
          </div>
        </div>

        {/* Authoritative Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#8B96A5]">
              Progress Basis: <strong className="text-white">{project.progressBasis}</strong>
            </span>
            <span className="text-lg font-black text-[#FF6B2C]">
              {project.calculatedProgress ?? 0}%
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#08090D] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF6B2C] to-[#FF9B45] transition-all"
              style={{ width: `${project.calculatedProgress ?? 0}%` }}
            />
          </div>
        </div>

        {project.clientBlockedNotice && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{project.clientBlockedNotice}</span>
          </div>
        )}

        {/* Phase Stepper */}
        <div className="grid grid-cols-5 gap-2 pt-2">
          {PHASES.map((phase, idx) => {
            const done = idx < activePhase || project.agencyStatus === "Completed";
            const current = idx === activePhase && project.agencyStatus !== "Completed";
            return (
              <div
                key={phase}
                className={`p-2.5 rounded-xl border text-center text-[11px] font-bold ${
                  done
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    : current
                    ? "bg-[#FF6B2C]/20 border-[#FF6B2C] text-[#FF6B2C]"
                    : "bg-[#0D1016] border-[#242C38] text-[#8B96A5]"
                }`}
              >
                <div>{phase}</div>
                <div className="text-[9px] font-normal mt-0.5">
                  {done ? "Completed" : current ? "In Progress" : "Not Started"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delivery Confirmation Banner */}
      {canConfirmDelivery && !project.deliveryConfirmation?.confirmedAt && (
        <form
          onSubmit={submitDelivery}
          className="p-6 rounded-2xl bg-[#FF6B2C]/10 border border-[#FF6B2C]/40 space-y-4"
        >
          <div className="text-sm font-black text-white">
            Project Delivered — Confirm Delivery
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              "Project Delivered Successfully",
              "Minor Revisions Needed",
              "Major Issue/Not Yet Complete",
            ].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setDeliveryForm({ ...deliveryForm, decision: opt })}
                className={`p-3 rounded-xl border text-xs font-semibold text-left ${
                  deliveryForm.decision === opt
                    ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                    : "bg-[#121720] text-[#8B96A5] border-[#242C38]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            placeholder="Optional delivery feedback..."
            value={deliveryForm.feedback}
            onChange={(e) => setDeliveryForm({ ...deliveryForm, feedback: e.target.value })}
            className="w-full p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />
          <button
            type="submit"
            disabled={deliverySaving}
            className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold"
          >
            {deliverySaving ? "Saving..." : "Submit Delivery Confirmation"}
          </button>
        </form>
      )}

      {/* Official Project Review Form */}
      {canReview && (
        <form
          onSubmit={submitReview}
          className="p-6 rounded-2xl bg-[#121720] border border-[#FF6B2C]/40 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-black">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>Submit Official Project Review</span>
          </div>
          {reviewMsg && <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-300 text-xs">{reviewMsg}</div>}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {(
              [
                ["communication", "Communication"],
                ["qualityOfWork", "Quality of Work"],
                ["timelyDelivery", "Timely Delivery"],
                ["professionalism", "Professionalism"],
                ["technicalExecution", "Technical Execution"],
                ["overallSatisfaction", "Overall Satisfaction"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="p-2.5 rounded-xl bg-[#0D1016] border border-[#242C38]">
                <div className="text-[11px] text-[#8B96A5]">{label}</div>
                <select
                  value={(reviewForm.categoryRatings as any)[key]}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      categoryRatings: {
                        ...reviewForm.categoryRatings,
                        [key]: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 bg-transparent text-amber-400 font-bold focus:outline-none"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n} className="bg-[#0D1016]">
                      {n} ★
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              value={reviewForm.designation}
              onChange={(e) => setReviewForm({ ...reviewForm, designation: e.target.value })}
              placeholder="Your Role / Title"
              className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-white"
            />
            <select
              value={reviewForm.recommendation}
              onChange={(e) => setReviewForm({ ...reviewForm, recommendation: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[#08090D] border border-[#242C38] text-white"
            >
              <option value="Yes">Recommend Creative Tanks: Yes</option>
              <option value="Maybe">Recommend Creative Tanks: Maybe</option>
              <option value="No">Recommend Creative Tanks: No</option>
            </select>
          </div>

          <textarea
            rows={3}
            required
            placeholder="What was your experience working with Creative Tanks?"
            value={reviewForm.testimonial}
            onChange={(e) => setReviewForm({ ...reviewForm, testimonial: e.target.value })}
            className="w-full p-3 rounded-xl bg-[#08090D] border border-[#242C38] text-xs text-white"
          />

          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#FF6B2C] text-white text-xs font-bold">
            Submit Review for Moderation
          </button>
        </form>
      )}

      {existingReview && (
        <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs flex items-center gap-2 text-emerald-300">
          <ShieldCheck className="w-4 h-4" />
          <span>
            Review submitted ({existingReview.rating}★) — Status:{" "}
            <strong className="uppercase">{existingReview.visibilityStatus || existingReview.status}</strong>
          </span>
        </div>
      )}

      {/* Team Visibility + Latest Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#FF6B2C]" /> Assigned Project Team
          </h2>
          {project.teamAssignments?.length === 0 ? (
            <p className="text-xs text-[#8B96A5]">Team roster will appear once assigned.</p>
          ) : (
            <div className="space-y-2.5">
              {project.teamAssignments.map((m: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex items-center gap-3">
                  <img
                    src={m.avatar || "/images/logo.png"}
                    alt={m.memberName}
                    className="w-9 h-9 rounded-full object-cover border border-[#242C38]"
                  />
                  <div>
                    <div className="text-xs font-bold text-white">{m.memberName}</div>
                    <div className="text-[11px] text-[#FF6B2C]">{m.role}</div>
                    {m.responsibility && <div className="text-[10px] text-[#8B96A5]">{m.responsibility}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#121720] border border-[#242C38] space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#8B96A5] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#FF6B2C]" /> Key Milestones ({milestones.length})
          </h2>
          <div className="space-y-2">
            {milestones.slice(0, 5).map((m: any) => (
              <div key={m._id} className="p-3 rounded-xl bg-[#0D1016] border border-[#242C38] flex justify-between text-xs">
                <span className="font-semibold">{m.name}</span>
                <span className="text-[#FF6B2C] font-bold">{m.status}</span>
              </div>
            ))}
            {updates.length > 0 && (
              <div className="pt-2 text-[11px] text-[#8B96A5]">
                Latest approved update: <strong className="text-white">{updates[0].completedWork || updates[0].workedOn}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
