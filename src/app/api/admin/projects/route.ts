import { NextRequest } from "next/server";
import { Project } from "@/models/Project";
import { projectSchema } from "@/lib/validations/admin";
import { handleAdminList, handleAdminCreate } from "@/lib/admin-crud";
import { createNotification } from "@/lib/activity";

const projectCrudOpts = {
  model: Project,
  entityType: "project",
  searchFields: ["title", "shortOverview", "industry", "clientName", "technologies"],
  defaultSort: { order: 1 as const, createdAt: -1 as const },
  schema: projectSchema,
};

export async function GET(req: NextRequest) {
  return handleAdminList(req, projectCrudOpts);
}

export async function POST(req: NextRequest) {
  return handleAdminCreate(req, projectCrudOpts, "create", async (doc) => {
    if (doc.publishStatus === "published") {
      await createNotification({
        type: "project_published",
        title: `Project Published: ${doc.title}`,
        message: `${doc.title} is now live in the portfolio.`,
        link: `/admin/projects/${doc._id}/edit`,
        entityType: "project",
        entityId: doc._id.toString(),
      });
    }
  });
}
