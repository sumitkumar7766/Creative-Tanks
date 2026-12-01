import React from "react";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Achievement } from "@/models/Achievement";
import AchievementForm from "@/components/admin/AchievementForm";

export const dynamic = "force-dynamic";

export default async function EditAchievementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();
  const item = await Achievement.findById(id).lean();
  if (!item) notFound();
  return <AchievementForm mode="edit" initialData={JSON.parse(JSON.stringify(item))} />;
}
