import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "./mongodb";
import { AdminUser } from "../models/AdminUser";
import { AdminRoleSlug, hasPermission, Permission, ROLE_DEFAULT_PERMISSIONS } from "./permissions";

const JWT_SECRET =
  process.env.AUTH_SECRET || "creative_tanks_dev_secret_jwt_3847293847289347923847928347";
export const AUTH_COOKIE_NAME = "ct_admin_token";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRoleSlug;
  permissions: string[];
  avatar?: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(user: SessionUser): string {
  return jwt.sign(user, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyToken(token: string): SessionUser | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = verifyToken(token);
    if (!decoded) return null;

    // Verify user is still active in MongoDB when connected
    const db = await connectToDatabase();
    if (db && isDbConnected() && decoded.id !== "default_super_admin") {
      const dbUser = await AdminUser.findById(decoded.id).select("name email role permissions avatar isActive").lean();
      if (!dbUser || !dbUser.isActive) return null;
      return {
        id: dbUser._id.toString(),
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role as AdminRoleSlug,
        permissions:
          dbUser.permissions && dbUser.permissions.length > 0
            ? dbUser.permissions
            : ROLE_DEFAULT_PERMISSIONS[dbUser.role as AdminRoleSlug] || [],
        avatar: dbUser.avatar,
      };
    }

    return decoded;
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded) return null;

  try {
    const db = await connectToDatabase();
    if (db && isDbConnected() && decoded.id !== "default_super_admin") {
      const dbUser = await AdminUser.findById(decoded.id)
        .select("name email role permissions avatar isActive")
        .lean();
      if (!dbUser || !dbUser.isActive) return null;
      return {
        id: dbUser._id.toString(),
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role as AdminRoleSlug,
        permissions:
          dbUser.permissions && dbUser.permissions.length > 0
            ? dbUser.permissions
            : ROLE_DEFAULT_PERMISSIONS[dbUser.role as AdminRoleSlug] || [],
        avatar: dbUser.avatar,
      };
    }
  } catch {
    // fallback to verified JWT if DB check encounters transient issue
  }

  return decoded;
}

export async function requireAdminApi(
  req: NextRequest,
  requiredPermission?: Permission
): Promise<{ user: SessionUser } | { errorResponse: NextResponse }> {
  const user = await getSessionFromRequest(req);
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: `Forbidden: missing '${requiredPermission}' permission` },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export function checkRolePermission(
  user: SessionUser | null,
  requiredRole?: AdminRoleSlug
): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (!requiredRole) return true;
  return user.role === requiredRole;
}
