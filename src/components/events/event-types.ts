export type WorkspaceMode = "admin" | "team";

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

export const EVENT_TASK_STATUSES = [
  "Backlog",
  "To Do",
  "Assigned",
  "In Progress",
  "Under Review",
  "Revision Required",
  "Completed",
  "Blocked",
  "On Hold",
  "Cancelled",
] as const;

export const EVENT_TASK_PRIORITIES = ["Low", "Normal", "High", "Urgent"] as const;

export const EVENT_DOC_CATEGORIES = [
  "Event Guidelines",
  "Registration Documents",
  "Identity / Eligibility Documents",
  "Problem Statements",
  "Research",
  "PPT",
  "Project Reports",
  "Designs",
  "Source Code Links",
  "Demo Videos",
  "Submission Proof",
  "Certificates",
  "Results",
  "Other Documents",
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

export function fmtDate(d?: string | Date | null): string {
  if (!d) return "Not set";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "Not set";
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function fmtDateInput(d?: string | Date | null): string {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toISOString().slice(0, 10);
}

export async function uploadEventAsset(
  file: File,
  mode: WorkspaceMode,
  folder = "creative-tanks/events"
): Promise<string> {
  const sigEndpoint =
    mode === "admin" ? "/api/admin/media/signature" : "/api/team/media/signature";
  const sigRes = await fetch(sigEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  const sigJson = await sigRes.json();
  const sig = sigJson?.data;

  if (sig?.configured && sig?.cloudName && sig?.apiKey && sig?.signature) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("api_key", sig.apiKey);
    fd.append("timestamp", String(sig.timestamp));
    fd.append("signature", sig.signature);
    fd.append("folder", sig.folder);
    const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
      method: "POST",
      body: fd,
    });
    const upJson = await up.json();
    if (!up.ok || !upJson.secure_url) {
      throw new Error(upJson?.error?.message || "Cloudinary upload failed");
    }
    return upJson.secure_url;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}
