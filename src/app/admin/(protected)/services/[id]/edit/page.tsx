import React from "react";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Service } from "@/models/Service";
import ServiceForm from "@/components/admin/ServiceForm";

export const dynamic = "force-dynamic";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();
  const item = await Service.findById(id).lean();
  if (!item) notFound();
  return <ServiceForm mode="edit" initialData={JSON.parse(JSON.stringify(item))} />;
}
