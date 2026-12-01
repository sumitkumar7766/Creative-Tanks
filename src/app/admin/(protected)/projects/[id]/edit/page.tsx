import React from "react";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import ProjectForm from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();

  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();

  const project = await Project.findById(id).lean();
  if (!project) notFound();

  return <ProjectForm mode="edit" initialData={JSON.parse(JSON.stringify(project))} />;
}
