import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { Model, Types } from "mongoose";
import { ZodSchema } from "zod";
import { connectToDatabase, isDbConnected } from "./mongodb";
import { requireAdminApi } from "./auth";
import { Permission } from "./permissions";
import { sanitizeInput, escapeRegex, getClientIp } from "./rate-limit";
import { logActivity } from "./activity";

export interface AdminCrudOptions {
  model: Model<any>;
  entityType: string;
  searchFields?: string[];
  defaultSort?: Record<string, 1 | -1>;
  schema?: ZodSchema<any>;
  partialSchema?: ZodSchema<any>;
  slugField?: string;
}

export async function handleAdminList(
  req: NextRequest,
  opts: AdminCrudOptions,
  extraFilter: Record<string, any> = {}
) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const search = (searchParams.get("search") || "").trim();
    const sortParam = searchParams.get("sort") || "";

    const filter: Record<string, any> = { ...extraFilter };

    if (search && opts.searchFields && opts.searchFields.length > 0) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = opts.searchFields.map((field) => ({ [field]: regex }));
    }

    // Apply clean scalar filters from query params
    const ignoredParams = new Set(["page", "limit", "search", "sort"]);
    for (const [key, value] of searchParams.entries()) {
      if (ignoredParams.has(key) || !value || value === "all") continue;
      if (key.startsWith("$") || key.includes(".")) continue;
      if (value === "true") filter[key] = true;
      else if (value === "false") filter[key] = false;
      else filter[key] = value;
    }

    let sortObj: Record<string, 1 | -1> = opts.defaultSort || { createdAt: -1 };
    if (sortParam === "oldest") sortObj = { createdAt: 1 };
    else if (sortParam === "latest") sortObj = { createdAt: -1 };
    else if (sortParam === "name") sortObj = { title: 1, name: 1 };
    else if (sortParam === "updated") sortObj = { updatedAt: -1 };
    else if (sortParam === "order") sortObj = { order: 1, createdAt: -1 };

    const [items, total] = await Promise.all([
      opts.model
        .find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      opts.model.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    console.error(`Admin list error (${opts.entityType}):`, err);
    return NextResponse.json(
      { success: false, error: "Failed to load records" },
      { status: 500 }
    );
  }
}

export async function handleAdminCreate(
  req: NextRequest,
  opts: AdminCrudOptions,
  permission: Permission = "create",
  onCreated?: (doc: any, user: any) => Promise<void>
) {
  const auth = await requireAdminApi(req, permission);
  if ("errorResponse" in auth) return auth.errorResponse;

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const raw = await req.json();
    const clean = sanitizeInput(raw);

    let data = clean;
    if (opts.schema) {
      const parsed = opts.schema.safeParse(clean);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: parsed.error.issues[0]?.message || "Validation failed",
            issues: parsed.error.issues,
          },
          { status: 400 }
        );
      }
      data = parsed.data;
    }

    const created = await opts.model.create(data);

    await logActivity({
      user: auth.user,
      action: `${opts.entityType}_created`,
      entityType: opts.entityType,
      entityId: created._id.toString(),
      details: `Created ${opts.entityType}: ${created.title || created.name || created._id}`,
      ip: getClientIp(req),
    });

    if (onCreated) {
      await onCreated(created, auth.user);
    }

    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    if (err.code === 11000) {
      return NextResponse.json(
        { success: false, error: "A record with this unique identifier/slug already exists." },
        { status: 409 }
      );
    }
    console.error(`Admin create error (${opts.entityType}):`, err);
    return NextResponse.json(
      { success: false, error: "Failed to create record" },
      { status: 500 }
    );
  }
}

export async function handleAdminGetById(
  req: NextRequest,
  id: string,
  opts: AdminCrudOptions
) {
  const auth = await requireAdminApi(req, "view");
  if ("errorResponse" in auth) return auth.errorResponse;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid record ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const doc = await opts.model.findById(id).lean();
    if (!doc) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to load record" }, { status: 500 });
  }
}

export async function handleAdminUpdateById(
  req: NextRequest,
  id: string,
  opts: AdminCrudOptions,
  permission: Permission = "edit"
) {
  const auth = await requireAdminApi(req, permission);
  if ("errorResponse" in auth) return auth.errorResponse;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid record ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const raw = await req.json();
    const clean = sanitizeInput(raw);

    let data = clean;
    if (opts.partialSchema) {
      const parsed = opts.partialSchema.safeParse(clean);
      if (!parsed.success) {
        return NextResponse.json(
          {
            success: false,
            error: parsed.error.issues[0]?.message || "Validation failed",
            issues: parsed.error.issues,
          },
          { status: 400 }
        );
      }
      data = parsed.data;
    }

    const updated = await opts.model.findByIdAndUpdate(id, data, { new: true });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: `${opts.entityType}_updated`,
      entityType: opts.entityType,
      entityId: id,
      details: `Updated ${opts.entityType}: ${updated.title || updated.name || id}`,
      ip: getClientIp(req),
    });

    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    if (err.code === 11000) {
      return NextResponse.json(
        { success: false, error: "Duplicate slug or unique value." },
        { status: 409 }
      );
    }
    return NextResponse.json({ success: false, error: "Failed to update record" }, { status: 500 });
  }
}

export async function handleAdminDeleteById(
  req: NextRequest,
  id: string,
  opts: AdminCrudOptions,
  permission: Permission = "delete"
) {
  const auth = await requireAdminApi(req, permission);
  if ("errorResponse" in auth) return auth.errorResponse;

  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: "Invalid record ID" }, { status: 400 });
  }

  try {
    const db = await connectToDatabase();
    if (!db || !isDbConnected()) {
      return NextResponse.json({ success: false, error: "Database unavailable" }, { status: 503 });
    }

    const deleted = await opts.model.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Record not found" }, { status: 404 });
    }

    await logActivity({
      user: auth.user,
      action: `${opts.entityType}_deleted`,
      entityType: opts.entityType,
      entityId: id,
      details: `Deleted ${opts.entityType}: ${deleted.title || deleted.name || id}`,
      ip: getClientIp(req),
    });

    revalidateTag("public-data", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to delete record" }, { status: 500 });
  }
}
