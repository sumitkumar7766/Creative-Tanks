export function computeProfileCompletion(m: any): number {
  if (!m) return 0;
  let score = 0;
  if (m.name && m.designation && m.bio && m.bio.length >= 10) score += 15;
  if (m.avatar && !m.avatar.includes("logo.png")) score += 10;
  if (m.username && m.location && m.specialization) score += 10;
  if ((m.skillItems?.length || 0) > 0 || (m.skills?.length || 0) > 0) score += 15;
  if ((m.education?.length || 0) > 0) score += 10;
  if ((m.experience?.length || 0) > 0) score += 10;
  if ((m.profileProjects?.length || 0) > 0) score += 10;
  if ((m.profileAchievements?.length || 0) > 0) score += 10;
  if (m.linkedin || m.github || m.portfolioUrl) score += 5;
  if (m.availabilityLabel || (m.preferredWorkAreas?.length || 0) > 0) score += 5;
  return Math.min(100, score);
}

const isPublicApproved = (item: { visibility?: string; approvalStatus?: string }) =>
  item?.visibility === "public" && item?.approvalStatus === "approved";

/**
 * Strictly strips private contact details (email, phone, credentials) and returns
 * ONLY admin-approved and member-authorized public sections/items.
 */
export function sanitizeTeamMemberForPublic(m: any) {
  if (!m || !m.isVisible || m.profileApproved === false) return null;

  const sp = m.sectionPrivacy || {};
  const allowSection = (secKey: string) => {
    const sec = sp[secKey];
    if (!sec) return true; // backwards compatibility for legacy seeded members
    return sec.visibility === "public" && sec.approvalStatus === "approved";
  };

  return {
    _id: m._id?.toString(),
    name: m.name,
    username: m.username || "",
    designation: m.designation,
    role: m.role || "",
    location: allowSection("personal") ? m.location || "" : "",
    experienceLevel: allowSection("personal") ? m.experienceLevel || "" : "",
    specialization: allowSection("personal") ? m.specialization || "" : "",
    avatar: m.avatar || "/images/logo.png",
    bio: m.bio || "",
    availabilityLabel: m.availabilityLabel || "Available",
    preferredWorkAreas: m.preferredWorkAreas || [],
    skills: allowSection("skills") ? m.skills || [] : [],
    programmingLanguages: allowSection("skills") ? m.programmingLanguages || [] : [],
    frameworks: allowSection("skills") ? m.frameworks || [] : [],
    tools: allowSection("skills") ? m.tools || [] : [],
    softSkills: allowSection("skills") ? m.softSkills || [] : [],
    skillItems: allowSection("skills") ? (m.skillItems || []).filter(isPublicApproved) : [],
    education: allowSection("education") ? (m.education || []).filter(isPublicApproved) : [],
    experience: allowSection("experience") ? (m.experience || []).filter(isPublicApproved) : [],
    profileProjects: allowSection("projects")
      ? (m.profileProjects || []).filter(isPublicApproved)
      : [],
    profileAchievements: allowSection("achievements")
      ? (m.profileAchievements || []).filter(isPublicApproved)
      : [],
    linkedin: allowSection("socialLinks") ? m.linkedin || "" : "",
    github: allowSection("socialLinks") ? m.github || "" : "",
    portfolioUrl: allowSection("socialLinks") ? m.portfolioUrl || "" : "",
    twitter: allowSection("socialLinks") ? m.twitter || "" : "",
    instagram: allowSection("socialLinks") ? m.instagram || "" : "",
    otherSocials: allowSection("socialLinks") ? m.otherSocials || [] : [],
    joinedDate: m.joinedDate,
  };
}

/**
 * Owner / Admin preview helper: shows all member-authorized public sections & items
 * (including pending-approval items) while still stripping private contact details.
 */
export function sanitizeTeamMemberForPreview(m: any) {
  if (!m) return null;
  const sp = m.sectionPrivacy || {};
  const allowPreviewSection = (secKey: string) => {
    const sec = sp[secKey];
    if (!sec) return true;
    return sec.visibility !== "private";
  };
  const notPrivate = (item: { visibility?: string }) => item?.visibility !== "private";

  return {
    _id: m._id?.toString(),
    name: m.name,
    username: m.username || "",
    designation: m.designation,
    role: m.role || "",
    location: allowPreviewSection("personal") ? m.location || "" : "",
    experienceLevel: allowPreviewSection("personal") ? m.experienceLevel || "" : "",
    specialization: allowPreviewSection("personal") ? m.specialization || "" : "",
    avatar: m.avatar || "/images/logo.png",
    bio: m.bio || "",
    availabilityLabel: m.availabilityLabel || "Available",
    preferredWorkAreas: m.preferredWorkAreas || [],
    skills: allowPreviewSection("skills") ? m.skills || [] : [],
    programmingLanguages: allowPreviewSection("skills") ? m.programmingLanguages || [] : [],
    frameworks: allowPreviewSection("skills") ? m.frameworks || [] : [],
    tools: allowPreviewSection("skills") ? m.tools || [] : [],
    softSkills: allowPreviewSection("skills") ? m.softSkills || [] : [],
    skillItems: allowPreviewSection("skills") ? (m.skillItems || []).filter(notPrivate) : [],
    education: allowPreviewSection("education") ? (m.education || []).filter(notPrivate) : [],
    experience: allowPreviewSection("experience") ? (m.experience || []).filter(notPrivate) : [],
    profileProjects: allowPreviewSection("projects")
      ? (m.profileProjects || []).filter(notPrivate)
      : [],
    profileAchievements: allowPreviewSection("achievements")
      ? (m.profileAchievements || []).filter(notPrivate)
      : [],
    linkedin: allowPreviewSection("socialLinks") ? m.linkedin || "" : "",
    github: allowPreviewSection("socialLinks") ? m.github || "" : "",
    portfolioUrl: allowPreviewSection("socialLinks") ? m.portfolioUrl || "" : "",
    twitter: allowPreviewSection("socialLinks") ? m.twitter || "" : "",
    instagram: allowPreviewSection("socialLinks") ? m.instagram || "" : "",
    otherSocials: allowPreviewSection("socialLinks") ? m.otherSocials || [] : [],
    joinedDate: m.joinedDate,
  };
}
