"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreateShareCardButton } from "@/components/shared/SocialAchievementCardModal";
import {
  User,
  Code2,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Trophy,
  Share2,
  Upload,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  EyeOff,
  ExternalLink,
  Save,
  Send,
  Loader2,
  AlertCircle,
  Sparkles,
  Image as ImageIcon,
  FileCheck2,
  X,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

type Visibility = "public" | "private";
type ApprovalStatus = "pending" | "approved" | "rejected";
type TabKey =
  | "overview"
  | "skills"
  | "education"
  | "experience"
  | "projects"
  | "achievements"
  | "social";

interface SectionPrivacyItem {
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface SkillItem {
  id: string;
  name: string;
  category: "language" | "framework" | "tool" | "soft" | "specialization";
  proficiency: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  specialization?: string;
  startYear?: string;
  graduationYear?: string;
  description?: string;
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface ExperienceItem {
  id: string;
  company: string;
  designation: string;
  employmentType: "Full-time" | "Part-time" | "Internship" | "Freelance" | "Contract";
  duration: string;
  responsibilities?: string;
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface ProfileProjectItem {
  id: string;
  name: string;
  description: string;
  assignedRole?: string;
  contribution?: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  images: string[];
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface ProfileAchievementItem {
  id: string;
  title: string;
  eventName?: string;
  type: "hackathon" | "win" | "award" | "certificate" | "recognition";
  rank?: string;
  year?: string;
  description?: string;
  certificateUrl?: string;
  proofUrl?: string;
  visibility: Visibility;
  approvalStatus: ApprovalStatus;
}

interface OtherSocial {
  label: string;
  url: string;
}

interface TeamProfileData {
  _id: string;
  name: string;
  username?: string;
  email?: string;
  designation: string;
  role?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  experienceLevel?: "Junior" | "Mid-Level" | "Senior" | "Lead" | "Principal";
  specialization?: string;
  availabilityLabel?: "Available" | "Busy" | "Not Available" | "Open to Collaboration";
  preferredWorkAreas?: string[];
  skills?: string[];
  technologies?: string[];
  programmingLanguages?: string[];
  frameworks?: string[];
  tools?: string[];
  softSkills?: string[];
  skillItems?: SkillItem[];
  education?: EducationItem[];
  experience?: ExperienceItem[];
  profileProjects?: ProfileProjectItem[];
  profileAchievements?: ProfileAchievementItem[];
  linkedin?: string;
  github?: string;
  portfolioUrl?: string;
  twitter?: string;
  instagram?: string;
  otherSocials?: OtherSocial[];
  sectionPrivacy?: Record<string, SectionPrivacyItem>;
  profileApproved?: boolean;
  profileReviewStatus?: ApprovalStatus;
  profileReviewNote?: string;
  profileCompletion?: number;
}

const TABS: { key: TabKey; label: string; privacyKey: string; icon: any }[] = [
  { key: "overview", label: "Overview", privacyKey: "personal", icon: User },
  { key: "skills", label: "Skills", privacyKey: "skills", icon: Code2 },
  { key: "education", label: "Education", privacyKey: "education", icon: GraduationCap },
  { key: "experience", label: "Experience", privacyKey: "experience", icon: Briefcase },
  { key: "projects", label: "Projects", privacyKey: "projects", icon: FolderGit2 },
  { key: "achievements", label: "Achievements", privacyKey: "achievements", icon: Trophy },
  { key: "social", label: "Social Links", privacyKey: "socialLinks", icon: Share2 },
];

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function ApprovalBadge({ status }: { status?: ApprovalStatus }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 border border-emerald-500/30">
        <CheckCircle2 className="w-3 h-3" /> Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-300 border border-rose-500/30">
        <XCircle className="w-3 h-3" /> Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300 border border-amber-500/30">
      <Clock className="w-3 h-3" /> Pending Approval
    </span>
  );
}

function VisibilityToggle({
  visibility,
  onChange,
}: {
  visibility: Visibility;
  onChange: (v: Visibility) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(visibility === "public" ? "private" : "public")}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium border transition ${
        visibility === "public"
          ? "bg-sky-500/10 text-sky-300 border-sky-500/30 hover:bg-sky-500/20"
          : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"
      }`}
    >
      {visibility === "public" ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
      {visibility === "public" ? "Public" : "Private"}
    </button>
  );
}

function SectionHeaderBar({
  title,
  subtitle,
  privacy,
  onToggleVisibility,
}: {
  title: string;
  subtitle: string;
  privacy?: SectionPrivacyItem;
  onToggleVisibility: (v: Visibility) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2">
        <VisibilityToggle
          visibility={privacy?.visibility || "public"}
          onChange={onToggleVisibility}
        />
        <ApprovalBadge status={privacy?.approvalStatus || "pending"} />
      </div>
    </div>
  );
}

export default function TeamProfilePage() {
  const [profile, setProfile] = useState<TeamProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Tag input buffers
  const [workAreasText, setWorkAreasText] = useState("");
  const [languagesText, setLanguagesText] = useState("");
  const [frameworksText, setFrameworksText] = useState("");
  const [toolsText, setToolsText] = useState("");
  const [softSkillsText, setSoftSkillsText] = useState("");

  // Sub-item draft editors
  const [skillDraft, setSkillDraft] = useState<SkillItem>({
    id: "",
    name: "",
    category: "framework",
    proficiency: "Intermediate",
    visibility: "public",
    approvalStatus: "pending",
  });
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);

  const [eduDraft, setEduDraft] = useState<EducationItem>({
    id: "",
    institution: "",
    degree: "",
    specialization: "",
    startYear: "",
    graduationYear: "",
    description: "",
    visibility: "public",
    approvalStatus: "pending",
  });
  const [editingEduId, setEditingEduId] = useState<string | null>(null);

  const [expDraft, setExpDraft] = useState<ExperienceItem>({
    id: "",
    company: "",
    designation: "",
    employmentType: "Full-time",
    duration: "",
    responsibilities: "",
    visibility: "public",
    approvalStatus: "pending",
  });
  const [editingExpId, setEditingExpId] = useState<string | null>(null);

  const [projDraft, setProjDraft] = useState<ProfileProjectItem>({
    id: "",
    name: "",
    description: "",
    assignedRole: "",
    contribution: "",
    technologies: [],
    githubUrl: "",
    liveUrl: "",
    images: [],
    visibility: "public",
    approvalStatus: "pending",
  });
  const [projTechText, setProjTechText] = useState("");
  const [editingProjId, setEditingProjId] = useState<string | null>(null);

  const [achDraft, setAchDraft] = useState<ProfileAchievementItem>({
    id: "",
    title: "",
    eventName: "",
    type: "hackathon",
    rank: "",
    year: "",
    description: "",
    certificateUrl: "",
    proofUrl: "",
    visibility: "public",
    approvalStatus: "pending",
  });
  const [editingAchId, setEditingAchId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/team/profile");
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to load profile");
        }
        const d: TeamProfileData = json.data;
        setProfile(d);
        setWorkAreasText((d.preferredWorkAreas || []).join(", "));
        setLanguagesText((d.programmingLanguages || []).join(", "));
        setFrameworksText((d.frameworks || []).join(", "));
        setToolsText((d.tools || []).join(", "));
        setSoftSkillsText((d.softSkills || []).join(", "));
      } catch (err: any) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function uploadAsset(file: File, folder: string): Promise<string> {
    const sigRes = await fetch("/api/team/media/signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });
    const sigJson = await sigRes.json();
    const sig = sigJson?.data;

    if (sig?.configured && sig?.cloudName && sig?.apiKey && sig?.signature) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sig.apiKey);
      formData.append("timestamp", String(sig.timestamp));
      formData.append("signature", sig.signature);
      formData.append("folder", sig.folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
        { method: "POST", body: formData }
      );
      const uploadJson = await uploadRes.json();
      if (!uploadRes.ok || !uploadJson.secure_url) {
        throw new Error(uploadJson?.error?.message || "Cloudinary upload failed");
      }
      return uploadJson.secure_url;
    }

    // Fallback data URL when Cloudinary env isn't configured locally
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setError(null);
    setUploadingField("avatar");
    try {
      const url = await uploadAsset(file, "creative-tanks/team-avatars");
      setProfile({ ...profile, avatar: url });
    } catch (err: any) {
      setError(err.message || "Avatar upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleProjectImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError(null);
    setUploadingField("project-image");
    try {
      const urls: string[] = [];
      for (const f of files.slice(0, 4)) {
        urls.push(await uploadAsset(f, "creative-tanks/team-projects"));
      }
      setProjDraft((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
    } catch (err: any) {
      setError(err.message || "Project image upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleCertificateUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingField("certificate");
    try {
      const url = await uploadAsset(file, "creative-tanks/team-certificates");
      setAchDraft((prev) => ({ ...prev, certificateUrl: url }));
    } catch (err: any) {
      setError(err.message || "Certificate upload failed");
    } finally {
      setUploadingField(null);
    }
  }

  function splitTags(str: string): string[] {
    return str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function updateSectionVisibility(sectionKey: string, visibility: Visibility) {
    if (!profile) return;
    const current = profile.sectionPrivacy?.[sectionKey] || {
      visibility: "public",
      approvalStatus: "pending",
    };
    setProfile({
      ...profile,
      sectionPrivacy: {
        ...(profile.sectionPrivacy || {}),
        [sectionKey]: { ...current, visibility },
      },
    });
  }

  function validateProfile(p: TeamProfileData): string | null {
    if (!p.name || p.name.trim().length < 2) return "Full name must be at least 2 characters.";
    if (!p.designation || p.designation.trim().length < 2) {
      return "Designation is required (at least 2 characters).";
    }
    if (p.username && !/^[a-zA-Z0-9_-]{2,40}$/.test(p.username.trim())) {
      return "Public username may only contain letters, numbers, hyphens, and underscores (2-40 chars).";
    }
    const urlFields = [p.linkedin, p.github, p.portfolioUrl, p.twitter, p.instagram].filter(Boolean);
    for (const u of urlFields) {
      if (u && !/^https?:\/\/.+/i.test(u)) {
        return `Invalid URL "${u}". URLs must start with http:// or https://`;
      }
    }
    return null;
  }

  async function handleSave(submitForApproval: boolean): Promise<boolean> {
    if (!profile) return false;
    setError(null);
    setSuccess(null);

    const validationErr = validateProfile(profile);
    if (validationErr) {
      setError(validationErr);
      return false;
    }

    setSaving(true);
    try {
      const payload = {
        ...profile,
        preferredWorkAreas: splitTags(workAreasText),
        programmingLanguages: splitTags(languagesText),
        frameworks: splitTags(frameworksText),
        tools: splitTags(toolsText),
        softSkills: splitTags(softSkillsText),
        skills: Array.from(
          new Set([
            ...(profile.skillItems || []).map((s) => s.name),
            ...splitTags(languagesText),
            ...splitTags(frameworksText),
            ...splitTags(toolsText),
          ])
        ),
        submitForApproval,
      };

      const res = await fetch("/api/team/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save profile");
      }
      setProfile(json.data);
      setSuccess(
        submitForApproval
          ? "Complete profile submitted for Admin approval!"
          : json.message || "Section saved as draft!"
      );
      return true;
    } catch (err: any) {
      setError(err.message || "Unable to save profile.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndNext() {
    const idx = TABS.findIndex((t) => t.key === activeTab);
    const ok = await handleSave(false);
    if (ok && idx >= 0 && idx < TABS.length - 1) {
      setActiveTab(TABS[idx + 1].key);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  // --- CRUD helpers for Skills, Education, Experience, Projects, Achievements ---
  function saveSkillDraft() {
    if (!profile) return;
    if (!skillDraft.name.trim()) {
      setError("Skill name is required.");
      return;
    }
    setError(null);
    const list = [...(profile.skillItems || [])];
    if (editingSkillId) {
      const idx = list.findIndex((i) => i.id === editingSkillId);
      if (idx >= 0) list[idx] = { ...skillDraft, id: editingSkillId, approvalStatus: "pending" };
    } else {
      list.push({ ...skillDraft, id: uid(), approvalStatus: "pending" });
    }
    setProfile({ ...profile, skillItems: list });
    setSkillDraft({
      id: "",
      name: "",
      category: "framework",
      proficiency: "Intermediate",
      visibility: "public",
      approvalStatus: "pending",
    });
    setEditingSkillId(null);
  }

  function saveEduDraft() {
    if (!profile) return;
    if (!eduDraft.institution.trim() || !eduDraft.degree.trim()) {
      setError("Institution and Degree are required.");
      return;
    }
    setError(null);
    const list = [...(profile.education || [])];
    if (editingEduId) {
      const idx = list.findIndex((i) => i.id === editingEduId);
      if (idx >= 0) list[idx] = { ...eduDraft, id: editingEduId, approvalStatus: "pending" };
    } else {
      list.push({ ...eduDraft, id: uid(), approvalStatus: "pending" });
    }
    setProfile({ ...profile, education: list });
    setEduDraft({
      id: "",
      institution: "",
      degree: "",
      specialization: "",
      startYear: "",
      graduationYear: "",
      description: "",
      visibility: "public",
      approvalStatus: "pending",
    });
    setEditingEduId(null);
  }

  function saveExpDraft() {
    if (!profile) return;
    if (!expDraft.company.trim() || !expDraft.designation.trim() || !expDraft.duration.trim()) {
      setError("Company, Designation, and Duration are required.");
      return;
    }
    setError(null);
    const list = [...(profile.experience || [])];
    if (editingExpId) {
      const idx = list.findIndex((i) => i.id === editingExpId);
      if (idx >= 0) list[idx] = { ...expDraft, id: editingExpId, approvalStatus: "pending" };
    } else {
      list.push({ ...expDraft, id: uid(), approvalStatus: "pending" });
    }
    setProfile({ ...profile, experience: list });
    setExpDraft({
      id: "",
      company: "",
      designation: "",
      employmentType: "Full-time",
      duration: "",
      responsibilities: "",
      visibility: "public",
      approvalStatus: "pending",
    });
    setEditingExpId(null);
  }

  function saveProjDraft() {
    if (!profile) return;
    if (!projDraft.name.trim() || !projDraft.description.trim()) {
      setError("Project Name and Description are required.");
      return;
    }
    setError(null);
    const item: ProfileProjectItem = {
      ...projDraft,
      technologies: splitTags(projTechText),
      id: editingProjId || uid(),
      approvalStatus: "pending",
    };
    const list = [...(profile.profileProjects || [])];
    if (editingProjId) {
      const idx = list.findIndex((i) => i.id === editingProjId);
      if (idx >= 0) list[idx] = item;
    } else {
      list.push(item);
    }
    setProfile({ ...profile, profileProjects: list });
    setProjDraft({
      id: "",
      name: "",
      description: "",
      assignedRole: "",
      contribution: "",
      technologies: [],
      githubUrl: "",
      liveUrl: "",
      images: [],
      visibility: "public",
      approvalStatus: "pending",
    });
    setProjTechText("");
    setEditingProjId(null);
  }

  function saveAchDraft() {
    if (!profile) return;
    if (!achDraft.title.trim()) {
      setError("Achievement title is required.");
      return;
    }
    setError(null);
    const item: ProfileAchievementItem = {
      ...achDraft,
      id: editingAchId || uid(),
      approvalStatus: "pending",
    };
    const list = [...(profile.profileAchievements || [])];
    if (editingAchId) {
      const idx = list.findIndex((i) => i.id === editingAchId);
      if (idx >= 0) list[idx] = item;
    } else {
      list.push(item);
    }
    setProfile({ ...profile, profileAchievements: list });
    setAchDraft({
      id: "",
      title: "",
      eventName: "",
      type: "hackathon",
      rank: "",
      year: "",
      description: "",
      certificateUrl: "",
      proofUrl: "",
      visibility: "public",
      approvalStatus: "pending",
    });
    setEditingAchId(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-slate-300 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#FF6B2C]" />
        Loading your professional profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
        {error || "Could not load your profile."}
      </div>
    );
  }

  const completion = profile.profileCompletion ?? 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 rounded-2xl overflow-hidden bg-slate-800 border border-white/15 shrink-0 flex items-center justify-center">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
              ) : (
                <User className="w-7 h-7 text-slate-400" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  {profile.name || "My Profile"}
                </h1>
                <ApprovalBadge status={profile.profileReviewStatus || "pending"} />
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                {profile.designation}
                {profile.username ? ` · @${profile.username}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile.username && (
              <Link
                href={`/team/${profile.username}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#FF6B2C]" />
                Preview Public Profile
              </Link>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50 transition"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save Draft
            </button>
          </div>
        </div>

        {/* Profile Completion Bar */}
        <div className="mt-5 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6B2C]" />
              Profile Completion
            </span>
            <span className="font-semibold text-white">{completion}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FF6B2C] to-amber-400 transition-all duration-300"
              style={{ width: `${completion}%` }}
            />
          </div>
          {profile.profileReviewStatus === "pending" && (
            <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 flex items-start gap-2">
              <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <div>
                <span className="font-semibold">Awaiting Admin Approval: </span>
                Your profile submission has been sent to Admin for review. You will receive a
                notification as soon as it is approved or if changes are requested.
              </div>
            </div>
          )}
          {profile.profileReviewStatus === "approved" && profile.profileApproved && (
            <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <div>
                <span className="font-semibold">Public Profile Approved &amp; Live: </span>
                Your approved sections are published on the public team directory.
                {profile.profileReviewNote ? ` Note: ${profile.profileReviewNote}` : ""}
              </div>
            </div>
          )}
          {profile.profileReviewStatus === "rejected" && profile.profileReviewNote && (
            <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <span className="font-semibold">Admin Review Note: </span>
                {profile.profileReviewNote}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            {error}
          </span>
          <button onClick={() => setError(null)} className="text-rose-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {success}
          </span>
          <button onClick={() => setSuccess(null)} className="text-emerald-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold border transition ${
                active
                  ? "bg-[#FF6B2C] text-white border-[#FF6B2C]"
                  : "bg-[#121720] text-slate-300 border-white/10 hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Card Content */}
      <div className="rounded-2xl border border-white/10 bg-[#121720] p-6">
        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div>
            <SectionHeaderBar
              title="Personal Overview &amp; Availability"
              subtitle="Public profile identity, designation, experience level, and collaboration status."
              privacy={profile.sectionPrivacy?.personal}
              onToggleVisibility={(v) => updateSectionVisibility("personal", v)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Avatar Upload */}
              <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-[#08090D] border border-white/10">
                <div className="h-20 w-20 rounded-2xl overflow-hidden bg-slate-800 border border-white/15 shrink-0 flex items-center justify-center">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt={profile.name} className="h-full w-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-500" />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium text-white">Profile Photo</div>
                  <p className="text-xs text-slate-400">
                    Uploaded via Cloudinary. Recommended square PNG/JPG under 5MB.
                  </p>
                  <label className="inline-flex items-center gap-2 cursor-pointer rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition">
                    {uploadingField === "avatar" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-[#FF6B2C]" />
                    )}
                    Upload New Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name *</label>
                <input
                  value={profile.name || ""}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Public Username (for /team/[username])
                </label>
                <input
                  value={profile.username || ""}
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  placeholder="e.g. aarav-sharma"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Designation *</label>
                <input
                  value={profile.designation || ""}
                  onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                  placeholder="e.g. Full Stack Engineer"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Team Role</label>
                <input
                  value={profile.role || ""}
                  onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                  placeholder="e.g. Core Engineering / Frontend Lead"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Location</label>
                <input
                  value={profile.location || ""}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  placeholder="e.g. Bengaluru, India"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Experience Level</label>
                <select
                  value={profile.experienceLevel || "Mid-Level"}
                  onChange={(e) => setProfile({ ...profile, experienceLevel: e.target.value as any })}
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                >
                  <option value="Junior">Junior</option>
                  <option value="Mid-Level">Mid-Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                  <option value="Principal">Principal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Availability</label>
                <select
                  value={profile.availabilityLabel || "Available"}
                  onChange={(e) => setProfile({ ...profile, availabilityLabel: e.target.value as any })}
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Open to Collaboration">Open to Collaboration</option>
                  <option value="Busy">Busy</option>
                  <option value="Not Available">Not Available</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Preferred Work Areas (comma-separated)
                </label>
                <input
                  value={workAreasText}
                  onChange={(e) => setWorkAreasText(e.target.value)}
                  placeholder="e.g. Next.js Apps, AI Agents, Design Systems"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Short Bio</label>
                <textarea
                  rows={4}
                  value={profile.bio || ""}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Write a concise professional introduction..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* 2. SKILLS TAB */}
        {activeTab === "skills" && (
          <div>
            <SectionHeaderBar
              title="Skills, Specialization &amp; Tech Stack"
              subtitle="Add structured skills with proficiency levels plus categorized technology tags."
              privacy={profile.sectionPrivacy?.skills}
              onToggleVisibility={(v) => updateSectionVisibility("skills", v)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Primary Specialization</label>
                <input
                  value={profile.specialization || ""}
                  onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                  placeholder="e.g. Full-Stack Web & Cloud Architecture"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Programming Languages (comma-separated)
                </label>
                <input
                  value={languagesText}
                  onChange={(e) => setLanguagesText(e.target.value)}
                  placeholder="TypeScript, Python, Go"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Frameworks &amp; Libraries (comma-separated)
                </label>
                <input
                  value={frameworksText}
                  onChange={(e) => setFrameworksText(e.target.value)}
                  placeholder="Next.js, React, Tailwind CSS, Express"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Tools &amp; Platforms (comma-separated)
                </label>
                <input
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  placeholder="MongoDB, Docker, Cloudinary, Vercel"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Soft Skills (comma-separated)
                </label>
                <input
                  value={softSkillsText}
                  onChange={(e) => setSoftSkillsText(e.target.value)}
                  placeholder="Technical Leadership, Client Communication, Agile Delivery"
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
            </div>

            {/* Structured Skill Item Form */}
            <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 mb-5">
              <div className="text-xs font-semibold text-white mb-3">
                {editingSkillId ? "Edit Skill Entry" : "Add Highlighted Skill with Proficiency"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  value={skillDraft.name}
                  onChange={(e) => setSkillDraft({ ...skillDraft, name: e.target.value })}
                  placeholder="Skill name (e.g. Next.js)"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <select
                  value={skillDraft.category}
                  onChange={(e) => setSkillDraft({ ...skillDraft, category: e.target.value as any })}
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="language">Language</option>
                  <option value="framework">Framework</option>
                  <option value="tool">Tool</option>
                  <option value="specialization">Specialization</option>
                  <option value="soft">Soft Skill</option>
                </select>
                <select
                  value={skillDraft.proficiency}
                  onChange={(e) => setSkillDraft({ ...skillDraft, proficiency: e.target.value as any })}
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
                <div className="flex items-center gap-2">
                  <VisibilityToggle
                    visibility={skillDraft.visibility}
                    onChange={(v) => setSkillDraft({ ...skillDraft, visibility: v })}
                  />
                  <button
                    type="button"
                    onClick={saveSkillDraft}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#FF6B2C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#ff7f47]"
                  >
                    <Plus className="w-3.5 h-3.5" /> {editingSkillId ? "Update" : "Add"}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(profile.skillItems || []).map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-[#08090D] p-3.5 flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{item.name}</div>
                    <div className="text-[11px] text-slate-400 capitalize mt-0.5">
                      {item.category} · {item.proficiency}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                        {item.visibility}
                      </span>
                      <ApprovalBadge status={item.approvalStatus} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSkillDraft(item);
                        setEditingSkillId(item.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          skillItems: (profile.skillItems || []).filter((x) => x.id !== item.id),
                        })
                      }
                      className="p-1.5 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. EDUCATION TAB */}
        {activeTab === "education" && (
          <div>
            <SectionHeaderBar
              title="Education History"
              subtitle="Academic qualifications, degrees, and specializations."
              privacy={profile.sectionPrivacy?.education}
              onToggleVisibility={(v) => updateSectionVisibility("education", v)}
            />

            <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 mb-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                {editingEduId ? "Edit Education" : "Add Education"}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={eduDraft.institution}
                  onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })}
                  placeholder="College / University *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={eduDraft.degree}
                  onChange={(e) => setEduDraft({ ...eduDraft, degree: e.target.value })}
                  placeholder="Degree (e.g. B.Tech CSE) *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={eduDraft.specialization || ""}
                  onChange={(e) => setEduDraft({ ...eduDraft, specialization: e.target.value })}
                  placeholder="Specialization (e.g. AI & ML)"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={eduDraft.startYear || ""}
                    onChange={(e) => setEduDraft({ ...eduDraft, startYear: e.target.value })}
                    placeholder="Start Year (2021)"
                    className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    value={eduDraft.graduationYear || ""}
                    onChange={(e) => setEduDraft({ ...eduDraft, graduationYear: e.target.value })}
                    placeholder="Graduation (2025)"
                    className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={eduDraft.description || ""}
                  onChange={(e) => setEduDraft({ ...eduDraft, description: e.target.value })}
                  placeholder="Coursework, societies, honors..."
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <VisibilityToggle
                  visibility={eduDraft.visibility}
                  onChange={(v) => setEduDraft({ ...eduDraft, visibility: v })}
                />
                <button
                  type="button"
                  onClick={saveEduDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff7f47]"
                >
                  <Plus className="w-3.5 h-3.5" /> {editingEduId ? "Update Education" : "Add Education"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {(profile.education || []).map((ed) => (
                <div
                  key={ed.id}
                  className="rounded-xl border border-white/10 bg-[#08090D] p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{ed.degree}</div>
                    <div className="text-xs text-slate-300 mt-0.5">
                      {ed.institution}
                      {ed.specialization ? ` · ${ed.specialization}` : ""}
                    </div>
                    {(ed.startYear || ed.graduationYear) && (
                      <div className="text-[11px] text-slate-400 mt-1">
                        {ed.startYear || "—"} – {ed.graduationYear || "Present"}
                      </div>
                    )}
                    {ed.description && <p className="text-xs text-slate-400 mt-2">{ed.description}</p>}
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                        {ed.visibility}
                      </span>
                      <ApprovalBadge status={ed.approvalStatus} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEduDraft(ed);
                        setEditingEduId(ed.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          education: (profile.education || []).filter((x) => x.id !== ed.id),
                        })
                      }
                      className="p-1.5 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. EXPERIENCE TAB */}
        {activeTab === "experience" && (
          <div>
            <SectionHeaderBar
              title="Work Experience"
              subtitle="Past and current roles, internships, and key responsibilities."
              privacy={profile.sectionPrivacy?.experience}
              onToggleVisibility={(v) => updateSectionVisibility("experience", v)}
            />

            <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 mb-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                {editingExpId ? "Edit Experience" : "Add Experience"}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={expDraft.company}
                  onChange={(e) => setExpDraft({ ...expDraft, company: e.target.value })}
                  placeholder="Company / Organization *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={expDraft.designation}
                  onChange={(e) => setExpDraft({ ...expDraft, designation: e.target.value })}
                  placeholder="Designation / Role *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <select
                  value={expDraft.employmentType}
                  onChange={(e) => setExpDraft({ ...expDraft, employmentType: e.target.value as any })}
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Contract">Contract</option>
                </select>
                <input
                  value={expDraft.duration}
                  onChange={(e) => setExpDraft({ ...expDraft, duration: e.target.value })}
                  placeholder="Duration (e.g. Jan 2024 – Present) *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <textarea
                  rows={3}
                  value={expDraft.responsibilities || ""}
                  onChange={(e) => setExpDraft({ ...expDraft, responsibilities: e.target.value })}
                  placeholder="Key responsibilities and measurable impact..."
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <VisibilityToggle
                  visibility={expDraft.visibility}
                  onChange={(v) => setExpDraft({ ...expDraft, visibility: v })}
                />
                <button
                  type="button"
                  onClick={saveExpDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff7f47]"
                >
                  <Plus className="w-3.5 h-3.5" /> {editingExpId ? "Update Experience" : "Add Experience"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {(profile.experience || []).map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-white/10 bg-[#08090D] p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {ex.designation} <span className="text-[#FF6B2C]">@ {ex.company}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {ex.employmentType} · {ex.duration}
                    </div>
                    {ex.responsibilities && (
                      <p className="text-xs text-slate-300 mt-2 whitespace-pre-line">{ex.responsibilities}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                        {ex.visibility}
                      </span>
                      <ApprovalBadge status={ex.approvalStatus} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setExpDraft(ex);
                        setEditingExpId(ex.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          experience: (profile.experience || []).filter((x) => x.id !== ex.id),
                        })
                      }
                      className="p-1.5 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. PROJECTS TAB */}
        {activeTab === "projects" && (
          <div>
            <SectionHeaderBar
              title="Portfolio Projects"
              subtitle="Showcase your personal and team projects, contributions, tech stack, and screenshots."
              privacy={profile.sectionPrivacy?.projects}
              onToggleVisibility={(v) => updateSectionVisibility("projects", v)}
            />

            <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 mb-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                {editingProjId ? "Edit Project" : "Add Project"}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={projDraft.name}
                  onChange={(e) => setProjDraft({ ...projDraft, name: e.target.value })}
                  placeholder="Project Name *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={projDraft.assignedRole || ""}
                  onChange={(e) => setProjDraft({ ...projDraft, assignedRole: e.target.value })}
                  placeholder="Your Role (e.g. Lead Backend Engineer)"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={projTechText}
                  onChange={(e) => setProjTechText(e.target.value)}
                  placeholder="Technologies (comma-separated, e.g. Next.js, MongoDB)"
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <textarea
                  rows={2}
                  value={projDraft.description}
                  onChange={(e) => setProjDraft({ ...projDraft, description: e.target.value })}
                  placeholder="Project Description *"
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <textarea
                  rows={2}
                  value={projDraft.contribution || ""}
                  onChange={(e) => setProjDraft({ ...projDraft, contribution: e.target.value })}
                  placeholder="Your specific contribution & architecture highlights"
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={projDraft.githubUrl || ""}
                  onChange={(e) => setProjDraft({ ...projDraft, githubUrl: e.target.value })}
                  placeholder="GitHub URL (https://github.com/...)"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={projDraft.liveUrl || ""}
                  onChange={(e) => setProjDraft({ ...projDraft, liveUrl: e.target.value })}
                  placeholder="Live Demo URL (https://...)"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs text-white">
                  {uploadingField === "project-image" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImageIcon className="w-3.5 h-3.5 text-[#FF6B2C]" />
                  )}
                  Upload Project Images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleProjectImageUpload}
                    className="hidden"
                  />
                </label>
                {projDraft.images.map((img, i) => (
                  <div key={i} className="relative h-12 w-16 rounded-lg overflow-hidden border border-white/15">
                    <img src={img} alt="Project preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setProjDraft((p) => ({
                          ...p,
                          images: p.images.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="absolute top-0.5 right-0.5 rounded-full bg-black/70 p-0.5 text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <VisibilityToggle
                  visibility={projDraft.visibility}
                  onChange={(v) => setProjDraft({ ...projDraft, visibility: v })}
                />
                <button
                  type="button"
                  onClick={saveProjDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff7f47]"
                >
                  <Plus className="w-3.5 h-3.5" /> {editingProjId ? "Update Project" : "Add Project"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(profile.profileProjects || []).map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-xl border border-white/10 bg-[#08090D] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white">{proj.name}</div>
                        {proj.assignedRole && (
                          <div className="text-[11px] text-[#FF6B2C]">{proj.assignedRole}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setProjDraft(proj);
                            setProjTechText((proj.technologies || []).join(", "));
                            setEditingProjId(proj.id);
                          }}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setProfile({
                              ...profile,
                              profileProjects: (profile.profileProjects || []).filter(
                                (x) => x.id !== proj.id
                              ),
                            })
                          }
                          className="p-1 text-rose-400 hover:text-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 mt-2">{proj.description}</p>
                    {proj.technologies?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {proj.technologies.map((t, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                        {proj.visibility}
                      </span>
                      <ApprovalBadge status={proj.approvalStatus} />
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      {proj.githubUrl && <span>GitHub</span>}
                      {proj.liveUrl && <span>Live</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. ACHIEVEMENTS TAB */}
        {activeTab === "achievements" && (
          <div>
            <SectionHeaderBar
              title="Hackathons, Awards &amp; Certificates"
              subtitle="Track hackathon wins, ranks, awards, and upload proof or certificates for admin verification."
              privacy={profile.sectionPrivacy?.achievements}
              onToggleVisibility={(v) => updateSectionVisibility("achievements", v)}
            />

            <div className="rounded-xl bg-[#08090D] border border-white/10 p-4 mb-5 space-y-3">
              <div className="text-xs font-semibold text-white">
                {editingAchId ? "Edit Achievement" : "Add Achievement"}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  value={achDraft.title}
                  onChange={(e) => setAchDraft({ ...achDraft, title: e.target.value })}
                  placeholder="Achievement Title *"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={achDraft.eventName || ""}
                  onChange={(e) => setAchDraft({ ...achDraft, eventName: e.target.value })}
                  placeholder="Hackathon / Event / Issuer Name"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <select
                  value={achDraft.type}
                  onChange={(e) => setAchDraft({ ...achDraft, type: e.target.value as any })}
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="hackathon">Hackathon Participation</option>
                  <option value="win">Hackathon Win</option>
                  <option value="award">Award</option>
                  <option value="certificate">Certificate</option>
                  <option value="recognition">Recognition</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={achDraft.rank || ""}
                    onChange={(e) => setAchDraft({ ...achDraft, rank: e.target.value })}
                    placeholder="Rank (e.g. 1st Place)"
                    className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  />
                  <input
                    value={achDraft.year || ""}
                    onChange={(e) => setAchDraft({ ...achDraft, year: e.target.value })}
                    placeholder="Year (e.g. 2026)"
                    className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={achDraft.description || ""}
                  onChange={(e) => setAchDraft({ ...achDraft, description: e.target.value })}
                  placeholder="What did you build or achieve?"
                  className="md:col-span-2 rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <input
                  value={achDraft.proofUrl || ""}
                  onChange={(e) => setAchDraft({ ...achDraft, proofUrl: e.target.value })}
                  placeholder="Proof / Devpost / LinkedIn Post URL"
                  className="rounded-lg bg-[#121720] border border-white/10 px-3 py-2 text-xs text-white outline-none"
                />
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg bg-white/10 hover:bg-white/15 px-3 py-2 text-xs text-white">
                    {uploadingField === "certificate" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileCheck2 className="w-3.5 h-3.5 text-[#FF6B2C]" />
                    )}
                    {achDraft.certificateUrl ? "Replace Certificate" : "Upload Certificate"}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleCertificateUpload}
                      className="hidden"
                    />
                  </label>
                  {achDraft.certificateUrl && (
                    <span className="text-[11px] text-emerald-400">Certificate attached</span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <VisibilityToggle
                  visibility={achDraft.visibility}
                  onChange={(v) => setAchDraft({ ...achDraft, visibility: v })}
                />
                <button
                  type="button"
                  onClick={saveAchDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF6B2C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff7f47]"
                >
                  <Plus className="w-3.5 h-3.5" /> {editingAchId ? "Update Achievement" : "Add Achievement"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {(profile.profileAchievements || []).map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-xl border border-white/10 bg-[#08090D] p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">{ach.title}</span>
                      {ach.rank && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          {ach.rank}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 capitalize">
                      {ach.type}
                      {ach.eventName ? ` · ${ach.eventName}` : ""}
                      {ach.year ? ` · ${ach.year}` : ""}
                    </div>
                    {ach.description && <p className="text-xs text-slate-300 mt-2">{ach.description}</p>}
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300 uppercase">
                        {ach.visibility}
                      </span>
                      <ApprovalBadge status={ach.approvalStatus} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <CreateShareCardButton
                      label="Share Card"
                      achievement={{
                        id: ach.id,
                        title: ach.title,
                        eventName: ach.eventName || (ach as any).organizer,
                        organizer: (ach as any).organizer,
                        position: ach.rank || (ach as any).award,
                        prizeAmount: (ach as any).award,
                        year: ach.year || (ach as any).date,
                        category: ach.type || (ach as any).category,
                        description: ach.description,
                        shareUrl: profile.username
                          ? `/team/${profile.username}`
                          : "/achievements",
                        members: [
                          {
                            id: profile._id,
                            name: profile.name,
                            username: profile.username,
                            designation: profile.designation,
                            avatar: profile.avatar,
                            profileUrl: profile.username ? `/team/${profile.username}` : undefined,
                          },
                        ],
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setAchDraft(ach);
                        setEditingAchId(ach.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          profileAchievements: (profile.profileAchievements || []).filter(
                            (x) => x.id !== ach.id
                          ),
                        })
                      }
                      className="p-1.5 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. SOCIAL LINKS TAB */}
        {activeTab === "social" && (
          <div>
            <SectionHeaderBar
              title="Social &amp; Developer Profiles"
              subtitle="Public links shown on your Creative Tanks portfolio page after Admin approval."
              privacy={profile.sectionPrivacy?.socialLinks}
              onToggleVisibility={(v) => updateSectionVisibility("socialLinks", v)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">LinkedIn URL</label>
                <input
                  value={profile.linkedin || ""}
                  onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">GitHub URL</label>
                <input
                  value={profile.github || ""}
                  onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Personal Portfolio URL</label>
                <input
                  value={profile.portfolioUrl || ""}
                  onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">X / Twitter URL</label>
                <input
                  value={profile.twitter || ""}
                  onChange={(e) => setProfile({ ...profile, twitter: e.target.value })}
                  placeholder="https://x.com/..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Instagram URL</label>
                <input
                  value={profile.instagram || ""}
                  onChange={(e) => setProfile({ ...profile, instagram: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full rounded-xl bg-[#08090D] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-[#FF6B2C] outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Bar: Save Draft & Next per section, final Submit for Approval on last step */}
        {(() => {
          const currentIdx = TABS.findIndex((t) => t.key === activeTab);
          const isFirst = currentIdx <= 0;
          const isLast = currentIdx === TABS.length - 1;
          const prevTab = !isFirst ? TABS[currentIdx - 1] : null;
          const nextTab = !isLast ? TABS[currentIdx + 1] : null;

          return (
            <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {prevTab ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setActiveTab(prevTab.key);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#08090D] px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50 transition"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous: {prevTab.label}
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 font-medium">
                    Step {currentIdx + 1} of {TABS.length}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!isFirst && (
                  <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                    Step {currentIdx + 1} of {TABS.length}
                  </span>
                )}
                {nextTab ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveAndNext}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff7f47] disabled:opacity-50 transition shadow-lg shadow-[#FF6B2C]/20"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>Save Draft &amp; Next: {nextTab.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff7f47] disabled:opacity-50 transition shadow-lg shadow-[#FF6B2C]/20"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Save Complete Profile &amp; Send for Approval</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
