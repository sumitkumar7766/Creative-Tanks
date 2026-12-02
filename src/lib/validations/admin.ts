import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(2, "Project title is required"),
  slug: z.string().min(2, "Slug is required"),
  tagline: z.string().optional().default(""),
  category: z.enum(["client", "product", "real_world", "innovation", "hackathon"]).default("client"),
  projectType: z
    .enum(["client_project", "own_product", "real_world", "innovation", "hackathon"])
    .default("client_project"),
  industry: z.string().min(2, "Industry is required"),
  technologies: z.array(z.string()).default([]),
  frontendTech: z.array(z.string()).default([]),
  backendTech: z.array(z.string()).default([]),
  databaseTech: z.array(z.string()).default([]),
  cloudHosting: z.array(z.string()).default([]),
  apis: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
  status: z
    .enum(["live", "delivered", "in_development", "prototype", "maintenance", "archived"])
    .default("delivered"),
  logo: z.string().optional().default(""),
  thumbnail: z.string().optional().default(""),
  coverImage: z.string().min(1, "Cover image URL is required"),
  gallery: z.array(z.string()).default([]),
  screenshots: z.array(z.string()).default([]),
  demoVideo: z.string().optional().default(""),
  shortOverview: z.string().min(5, "Short overview is required"),
  detailedOverview: z.string().min(10, "Detailed overview is required"),
  clientInfo: z.string().optional().default(""),
  clientName: z.string().optional().default(""),
  clientIndustry: z.string().optional().default(""),
  clientLogo: z.string().optional().default(""),
  clientTestimonial: z.string().optional().default(""),
  problemStatement: z.string().optional().default(""),
  challenges: z.string().optional().default(""),
  solution: z.string().optional().default(""),
  developmentProcess: z.string().optional().default(""),
  features: z.array(z.string()).default([]),
  results: z.string().optional().default(""),
  lessonsLearned: z.string().optional().default(""),
  architectureDiagram: z.string().optional().default(""),
  liveUrl: z.string().optional().default(""),
  githubUrl: z.string().optional().default(""),
  demoUrl: z.string().optional().default(""),
  proofUrl: z.string().optional().default(""),
  relatedLinks: z
    .array(z.object({ label: z.string(), url: z.string() }))
    .optional()
    .default([]),
  metrics: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional()
    .default([]),
  deliveryTimeline: z.string().optional().default(""),
  seoTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  ogImage: z.string().optional().default(""),
  canonicalUrl: z.string().optional().default(""),
  publishStatus: z.enum(["draft", "published", "scheduled"]).default("published"),
  featured: z.boolean().default(false),
  showOnHomepage: z.boolean().default(true),
  visibility: z.enum(["public", "partial", "private"]).default("public"),
  order: z.coerce.number().default(0),
});

export const achievementSchema = z.object({
  title: z.string().min(2, "Title is required"),
  slug: z.string().min(2, "Slug is required"),
  eventName: z.string().min(2, "Event name is required"),
  organizer: z.string().min(2, "Organizer is required"),
  eventDate: z.string().optional().default(""),
  year: z.coerce.number().min(2000).max(2100).default(2026),
  position: z.string().min(2, "Position is required"),
  prizeAmount: z.string().optional().default(""),
  currency: z.string().optional().default("INR"),
  category: z
    .enum(["winner", "grand_finalist", "runner_up", "top_rank", "innovation_award", "recognition"])
    .default("winner"),
  competitionTheme: z.string().optional().default(""),
  problemStatement: z.string().min(5, "Problem statement is required"),
  solutionSummary: z.string().min(5, "Solution summary is required"),
  innovationDetails: z.string().optional().default(""),
  technologies: z.array(z.string()).default([]),
  teamLeader: z.string().min(2, "Team leader is required"),
  teamMembers: z.array(z.string()).default([]),
  teamMemberIds: z.array(z.string()).default([]),
  certificateImage: z.string().optional().default(""),
  certificates: z.array(z.string()).default([]),
  eventPhotos: z.array(z.string()).default([]),
  proofUrl: z.string().optional().default(""),
  linkedProject: z.string().optional().default(""),
  description: z.string().min(5, "Description is required"),
  seoTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  verificationStatus: z
    .enum(["draft", "submitted", "verified", "rejected", "public"])
    .optional()
    .default("verified"),
  rejectionReason: z.string().optional().default(""),
  featured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const serviceSchema = z.object({
  title: z.string().min(2, "Service title is required"),
  slug: z.string().min(2, "Slug is required"),
  icon: z.string().default("Laptop"),
  category: z.string().min(2, "Category is required"),
  shortDescription: z.string().min(5, "Short description is required"),
  fullDescription: z.string().min(10, "Full description is required"),
  bannerImage: z.string().optional().default(""),
  keyBenefits: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  useCases: z.array(z.string()).default([]),
  startingPrice: z.coerce.number().min(0).default(1399),
  priceDisplayLabel: z.string().optional().default(""),
  deliveryTimeline: z.string().default("3-5 Days"),
  relatedProjects: z.array(z.string()).default([]),
  relatedPackages: z.array(z.string()).default([]),
  faqs: z
    .array(z.object({ question: z.string(), answer: z.string() }))
    .optional()
    .default([]),
  seoTitle: z.string().optional().default(""),
  metaDescription: z.string().optional().default(""),
  featured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const packageSchema = z.object({
  name: z.string().min(2, "Package name is required"),
  slug: z.string().min(2, "Slug is required"),
  packageType: z
    .enum(["starter", "professional", "business", "enterprise", "custom"])
    .default("starter"),
  serviceCategory: z.string().default("website"),
  tagline: z.string().optional().default(""),
  description: z.string().min(5, "Description is required"),
  price: z.coerce.number().min(0),
  discountPrice: z.coerce.number().optional(),
  priceDisplay: z.string().optional().default(""),
  currency: z.string().default("INR"),
  billingType: z.enum(["one-time", "monthly", "custom"]).default("one-time"),
  features: z.array(z.string()).default([]),
  featureLimits: z.array(z.string()).default([]),
  optionalFeatures: z.array(z.string()).default([]),
  notIncluded: z.array(z.string()).default([]),
  deliveryTime: z.string().default("3-7 Days"),
  revisionLimits: z.string().default("Unlimited"),
  supportDuration: z.string().default("30 Days"),
  isFeatured: z.boolean().default(false),
  isVisible: z.boolean().default(true),
  isActive: z.boolean().default(true),
  order: z.coerce.number().default(0),
});

export const comparisonFeatureSchema = z.object({
  name: z.string().min(2, "Feature name is required"),
  description: z.string().optional().default(""),
  type: z.enum(["boolean", "text", "addon"]).default("boolean"),
  starterValue: z.string().default("not_included"),
  professionalValue: z.string().default("included"),
  businessValue: z.string().default("included"),
  enterpriseValue: z.string().default("included"),
  order: z.coerce.number().default(0),
  isVisible: z.boolean().default(true),
});

export const pricingRuleSchema = z.object({
  featureKey: z.string().min(2, "Feature key is required"),
  name: z.string().min(2, "Rule name is required"),
  description: z.string().optional().default(""),
  ruleType: z
    .enum([
      "feature",
      "integration",
      "page",
      "revision",
      "urgent_delivery",
      "custom_ui",
      "maintenance",
      "discount",
      "tax",
      "min_price",
      "custom_threshold",
    ])
    .default("feature"),
  chargeType: z.enum(["fixed", "percentage", "multiplier"]).default("fixed"),
  serviceCategory: z.string().default("all"),
  basePrice: z.coerce.number().min(0),
  deliveryDaysAdd: z.coerce.number().default(0),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const clientSchema = z.object({
  name: z.string().min(2, "Client name is required"),
  company: z.string().min(1, "Company/Organization is required"),
  clientType: z
    .enum(["individual", "startup", "business", "organization", "institution", "other"])
    .default("startup"),
  logo: z.string().optional().default(""),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional().default(""),
  whatsapp: z.string().optional().default(""),
  website: z.string().optional().default(""),
  address: z.string().optional().default(""),
  status: z.enum(["active", "inactive", "completed", "archived"]).default("active"),
  portalEnabled: z.boolean().optional().default(true),
  linkedProjects: z.array(z.string()).default([]),
  linkedEnquiries: z.array(z.string()).default([]),
  notes: z.string().optional().default(""),
});

export const testimonialSchema = z.object({
  clientName: z.string().min(2, "Client name is required"),
  designation: z.string().min(2, "Designation is required"),
  organization: z.string().min(2, "Organization is required"),
  testimonial: z.string().min(10, "Testimonial text is required"),
  rating: z.coerce.number().min(1).max(5).default(5),
  avatar: z.string().optional().default(""),
  organizationLogo: z.string().optional().default(""),
  projectReference: z.string().optional().default(""),
  status: z.enum(["pending", "approved", "rejected"]).default("approved"),
  isApproved: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  order: z.coerce.number().default(0),
});

export const teamMemberSchema = z.object({
  name: z.string().min(2, "Name is required"),
  username: z.string().optional().default(""),
  email: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  designation: z.string().min(2, "Designation is required"),
  role: z.string().optional().default(""),
  avatar: z.string().min(1, "Profile image is required"),
  bio: z.string().min(5, "Biography is required"),
  skills: z.array(z.string()).default([]),
  technologies: z.array(z.string()).default([]),
  linkedin: z.string().optional().default(""),
  github: z.string().optional().default(""),
  portfolioUrl: z.string().optional().default(""),
  availabilityStatus: z.enum(["available", "busy", "overloaded", "offline"]).optional().default("available"),
  maxActiveTasks: z.coerce.number().optional().default(6),
  profileApproved: z.boolean().optional().default(true),
  order: z.coerce.number().default(0),
  isVisible: z.boolean().default(true),
});

export const adminUserCreateSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum([
    "super_admin",
    "admin",
    "content_manager",
    "project_manager",
    "enquiry_manager",
  ]),
  permissions: z.array(z.string()).optional(),
  phone: z.string().optional().default(""),
  isActive: z.boolean().default(true),
});
