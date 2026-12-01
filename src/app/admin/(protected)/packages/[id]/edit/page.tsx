import React from "react";
import { notFound } from "next/navigation";
import { Types } from "mongoose";
import { connectToDatabase, isDbConnected } from "@/lib/mongodb";
import { Package } from "@/models/Package";
import PackageForm from "@/components/admin/PackageForm";

export const dynamic = "force-dynamic";

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  const db = await connectToDatabase();
  if (!db || !isDbConnected()) notFound();
  const item = await Package.findById(id).lean();
  if (!item) notFound();
  return <PackageForm mode="edit" initialData={JSON.parse(JSON.stringify(item))} />;
}
