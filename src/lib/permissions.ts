export const ALL_PERMISSIONS = [
  "view",
  "create",
  "edit",
  "publish",
  "delete",
  "export",
  "manage_settings",
  "manage_users",
  "view_analytics",
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

export type AdminRoleSlug =
  | "super_admin"
  | "admin"
  | "project_manager"
  | "content_manager"
  | "enquiry_manager";

export const ROLE_DEFAULT_PERMISSIONS: Record<AdminRoleSlug, Permission[]> = {
  super_admin: [...ALL_PERMISSIONS],
  admin: [
    "view",
    "create",
    "edit",
    "publish",
    "delete",
    "export",
    "manage_settings",
    "view_analytics",
  ],
  project_manager: ["view", "create", "edit", "publish", "export", "view_analytics"],
  content_manager: ["view", "create", "edit", "publish"],
  enquiry_manager: ["view", "create", "edit", "export", "view_analytics"],
};

export const ROLE_DISPLAY_NAMES: Record<AdminRoleSlug, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  project_manager: "Project Manager",
  content_manager: "Content Manager",
  enquiry_manager: "Enquiry Manager",
};

export interface PermissionCheckUser {
  role: string;
  permissions?: string[];
}

export function hasPermission(
  user: PermissionCheckUser | null | undefined,
  required?: Permission
): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (user.permissions?.includes("all")) return true;
  if (!required) return true;
  if (user.permissions && user.permissions.length > 0) {
    return user.permissions.includes(required);
  }
  const defaults = ROLE_DEFAULT_PERMISSIONS[user.role as AdminRoleSlug];
  return defaults ? defaults.includes(required) : false;
}

export function canAccessSection(
  role: string,
  section:
    | "dashboard"
    | "analytics"
    | "projects"
    | "tasks"
    | "events"
    | "achievements"
    | "hackathons"
    | "services"
    | "team"
    | "testimonials"
    | "reviews"
    | "calendar"
    | "enquiries"
    | "clients"
    | "packages"
    | "pricing_rules"
    | "content"
    | "media"
    | "seo"
    | "notifications"
    | "users"
    | "roles"
    | "activity_logs"
    | "settings"
): boolean {
  if (role === "super_admin") return true;
  switch (section) {
    case "users":
    case "roles":
      return false;
    case "settings":
    case "activity_logs":
      return role === "admin";
    case "analytics":
      return ["admin", "project_manager", "enquiry_manager"].includes(role);
    case "enquiries":
    case "clients":
      return ["admin", "project_manager", "enquiry_manager"].includes(role);
    case "packages":
    case "pricing_rules":
      return ["admin"].includes(role);
    case "projects":
    case "tasks":
    case "events":
    case "calendar":
      return ["admin", "project_manager", "content_manager"].includes(role);
    case "reviews":
    case "hackathons":
    case "achievements":
    case "services":
    case "team":
    case "testimonials":
    case "content":
    case "media":
    case "seo":
      return ["admin", "content_manager", "project_manager"].includes(role);
    default:
      return true;
  }
}
