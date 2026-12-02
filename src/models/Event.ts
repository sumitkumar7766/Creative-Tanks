import mongoose, { Schema, Document, Model } from "mongoose";

export const EVENT_CATEGORIES = [
  "Hackathon",
  "Competition",
  "Workshop",
  "Conference",
  "Other",
] as const;

export const EVENT_STATUSES = [
  "draft",
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
  "archived",
] as const;

export const REGISTRATION_STATUSES = [
  "Not Started",
  "Registration In Progress",
  "Registered",
  "Registration Confirmed",
  "Shortlisted",
  "Selected",
  "Rejected",
  "Withdrawn",
] as const;

export const PROJECT_DEV_STAGES = [
  "Planning",
  "Research",
  "UI/UX",
  "Development",
  "Integration",
  "Testing",
  "Submission",
  "Final Demo",
] as const;

export interface ISubmissionChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: Date;
  required: boolean;
}

export interface IEventMilestone {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  weight: number;
  status: "pending" | "in_progress" | "completed";
  completedAt?: Date;
}

export interface IEvent extends Document {
  // Basic Info
  name: string;
  slug: string;
  category: (typeof EVENT_CATEGORIES)[number];
  organizer: string;
  description: string;
  logoUrl?: string;
  bannerUrl?: string;
  thumbnailUrl?: string;
  eventYear: number;
  mode: "Online" | "Offline" | "Hybrid";
  venue?: string;
  city?: string;
  state?: string;
  country?: string;
  websiteUrl?: string;
  registrationUrl?: string;
  unstopUrl?: string;
  officialUrl?: string;
  contactInfo?: string;

  // Important Dates
  registrationStartDate?: Date;
  registrationDeadline?: Date;
  teamFormationDeadline?: Date;
  startDate?: Date;
  endDate?: Date;
  submissionDeadline?: Date;
  resultAnnouncementDate?: Date;

  // Event Requirements
  eligibilityCriteria?: string;
  participationRules?: string;
  themes: string[];
  problemStatements: string[];
  tracks: string[];
  teamSizeLimit: number;
  requiredDocuments: string[];
  submissionRequirements?: string;
  registrationFee?: string;
  prizePool?: string;

  // Internal Management
  coordinatorId?: string;
  coordinatorName?: string;
  projectManagerId?: string;
  projectManagerName?: string;
  internalNotes?: string;
  priority: "Low" | "Normal" | "High" | "Critical";
  status: (typeof EVENT_STATUSES)[number];
  isPublishedToParticipants: boolean;
  isArchived: boolean;
  archivedAt?: Date;

  // Registration & Submission Tracker (never store third-party passwords)
  registration: {
    status: (typeof REGISTRATION_STATUSES)[number];
    registrationId?: string;
    unstopApplicationUrl?: string;
    confirmationNote?: string;
    submissionReferenceId?: string;
    organizerCommunication?: string;
    finalSubmissionDate?: Date;
    submissionStatus: "Not Submitted" | "In Progress" | "Submitted" | "Verified";
    checklist: ISubmissionChecklistItem[];
  };

  // Linked Project Tracking (connects to existing Project model via linkedProjectId)
  projectLink: {
    linkedProjectId?: string;
    projectName?: string;
    description?: string;
    problemStatement?: string;
    solution?: string;
    techStack: string[];
    githubUrl?: string;
    liveDemoUrl?: string;
    figmaUrl?: string;
    apiDocsUrl?: string;
    demoVideoUrl?: string;
    pptUrl?: string;
    reportUrl?: string;
    deploymentStatus: "Not Deployed" | "Staging" | "Production" | "Live Demo Ready";
    developmentStage: (typeof PROJECT_DEV_STAGES)[number];
  };

  // Timeline Milestones & Progress
  milestones: IEventMilestone[];
  calculatedProgress: number;
  manualProgressAdjustment?: number;
  manualProgressReason?: string;
  progressMode: "weighted" | "manual";

  // Results & Achievements Summary
  resultSummary: {
    resultStatus:
      | "Pending"
      | "Winner"
      | "First Place"
      | "Second Place"
      | "Third Place"
      | "Runner-up"
      | "Finalist"
      | "Participant"
      | "No Result";
    rank?: string;
    prizeMoney?: string;
    awardCategory?: string;
    certificateUrl?: string;
    resultAnnouncementUrl?: string;
    eventPhotos: string[];
    winningProjectTitle?: string;
    proofLinks: string[];
    juryFeedback?: string;
    verified: boolean;
    verifiedBy?: string;
    verifiedAt?: Date;
    linkedAchievementId?: string;
  };

  // Event-level Permissions config
  permissionsConfig: {
    allowMemberTaskCreation: boolean;
    allowPeerTaskAssignment: boolean;
    allowMemberDocUpload: boolean;
    requireTaskReview: boolean;
  };

  createdById?: string;
  createdByName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DEFAULT_SUBMISSION_CHECKLIST = [
  { id: "reg-done", label: "Registration completed", completed: false, required: true },
  { id: "team-done", label: "Team details submitted", completed: false, required: true },
  { id: "ps-done", label: "Problem statement selected", completed: false, required: true },
  { id: "abs-done", label: "Abstract submitted", completed: false, required: false },
  { id: "ppt-done", label: "PPT uploaded", completed: false, required: true },
  { id: "rep-done", label: "Project report uploaded", completed: false, required: false },
  { id: "git-done", label: "GitHub URL submitted", completed: false, required: true },
  { id: "vid-done", label: "Demo video submitted", completed: false, required: false },
  { id: "fin-done", label: "Final project submitted", completed: false, required: true },
];

const EventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    category: { type: String, enum: EVENT_CATEGORIES, default: "Hackathon", index: true },
    organizer: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
    bannerUrl: { type: String, default: "" },
    thumbnailUrl: { type: String, default: "" },
    eventYear: { type: Number, default: () => new Date().getFullYear(), index: true },
    mode: { type: String, enum: ["Online", "Offline", "Hybrid"], default: "Hybrid" },
    venue: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    country: { type: String, default: "India" },
    websiteUrl: { type: String, default: "" },
    registrationUrl: { type: String, default: "" },
    unstopUrl: { type: String, default: "" },
    officialUrl: { type: String, default: "" },
    contactInfo: { type: String, default: "" },

    registrationStartDate: { type: Date },
    registrationDeadline: { type: Date, index: true },
    teamFormationDeadline: { type: Date },
    startDate: { type: Date, index: true },
    endDate: { type: Date },
    submissionDeadline: { type: Date, index: true },
    resultAnnouncementDate: { type: Date },

    eligibilityCriteria: { type: String, default: "" },
    participationRules: { type: String, default: "" },
    themes: [{ type: String }],
    problemStatements: [{ type: String }],
    tracks: [{ type: String }],
    teamSizeLimit: { type: Number, default: 5, min: 1, max: 50 },
    requiredDocuments: [{ type: String }],
    submissionRequirements: { type: String, default: "" },
    registrationFee: { type: String, default: "" },
    prizePool: { type: String, default: "" },

    coordinatorId: { type: String, default: "" },
    coordinatorName: { type: String, default: "" },
    projectManagerId: { type: String, default: "" },
    projectManagerName: { type: String, default: "" },
    internalNotes: { type: String, default: "" },
    priority: { type: String, enum: ["Low", "Normal", "High", "Critical"], default: "Normal" },
    status: { type: String, enum: EVENT_STATUSES, default: "upcoming", index: true },
    isPublishedToParticipants: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false, index: true },
    archivedAt: { type: Date },

    registration: {
      status: { type: String, enum: REGISTRATION_STATUSES, default: "Not Started" },
      registrationId: { type: String, default: "" },
      unstopApplicationUrl: { type: String, default: "" },
      confirmationNote: { type: String, default: "" },
      submissionReferenceId: { type: String, default: "" },
      organizerCommunication: { type: String, default: "" },
      finalSubmissionDate: { type: Date },
      submissionStatus: {
        type: String,
        enum: ["Not Submitted", "In Progress", "Submitted", "Verified"],
        default: "Not Submitted",
      },
      checklist: {
        type: [
          {
            id: { type: String, required: true },
            label: { type: String, required: true },
            completed: { type: Boolean, default: false },
            completedBy: { type: String },
            completedAt: { type: Date },
            required: { type: Boolean, default: true },
          },
        ],
        default: () => DEFAULT_SUBMISSION_CHECKLIST,
      },
    },

    projectLink: {
      linkedProjectId: { type: String, default: "" },
      projectName: { type: String, default: "" },
      description: { type: String, default: "" },
      problemStatement: { type: String, default: "" },
      solution: { type: String, default: "" },
      techStack: [{ type: String }],
      githubUrl: { type: String, default: "" },
      liveDemoUrl: { type: String, default: "" },
      figmaUrl: { type: String, default: "" },
      apiDocsUrl: { type: String, default: "" },
      demoVideoUrl: { type: String, default: "" },
      pptUrl: { type: String, default: "" },
      reportUrl: { type: String, default: "" },
      deploymentStatus: {
        type: String,
        enum: ["Not Deployed", "Staging", "Production", "Live Demo Ready"],
        default: "Not Deployed",
      },
      developmentStage: {
        type: String,
        enum: PROJECT_DEV_STAGES,
        default: "Planning",
      },
    },

    milestones: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String },
        dueDate: { type: Date },
        weight: { type: Number, default: 1, min: 1 },
        status: { type: String, enum: ["pending", "in_progress", "completed"], default: "pending" },
        completedAt: { type: Date },
      },
    ],
    calculatedProgress: { type: Number, default: 0, min: 0, max: 100 },
    manualProgressAdjustment: { type: Number, min: 0, max: 100 },
    manualProgressReason: { type: String },
    progressMode: { type: String, enum: ["weighted", "manual"], default: "weighted" },

    resultSummary: {
      resultStatus: {
        type: String,
        enum: [
          "Pending",
          "Winner",
          "First Place",
          "Second Place",
          "Third Place",
          "Runner-up",
          "Finalist",
          "Participant",
          "No Result",
        ],
        default: "Pending",
      },
      rank: { type: String, default: "" },
      prizeMoney: { type: String, default: "" },
      awardCategory: { type: String, default: "" },
      certificateUrl: { type: String, default: "" },
      resultAnnouncementUrl: { type: String, default: "" },
      eventPhotos: [{ type: String }],
      winningProjectTitle: { type: String, default: "" },
      proofLinks: [{ type: String }],
      juryFeedback: { type: String, default: "" },
      verified: { type: Boolean, default: false },
      verifiedBy: { type: String },
      verifiedAt: { type: Date },
      linkedAchievementId: { type: String },
    },

    permissionsConfig: {
      allowMemberTaskCreation: { type: Boolean, default: true },
      allowPeerTaskAssignment: { type: Boolean, default: true },
      allowMemberDocUpload: { type: Boolean, default: true },
      requireTaskReview: { type: Boolean, default: true },
    },

    createdById: { type: String },
    createdByName: { type: String },
  },
  { timestamps: true }
);

EventSchema.index({ status: 1, category: 1, eventYear: -1, createdAt: -1 });

export const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);
