import { cache } from "react";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase, isDbConnected } from "./mongodb";
import { AdminUser } from "../models/AdminUser";
import { Client } from "../models/Client";
import { TeamMember } from "../models/TeamMember";
import { AdminRoleSlug, hasPermission, Permission, ROLE_DEFAULT_PERMISSIONS } from "./permissions";

// Short-TTL per-lambda active-user verification cache (eliminates redundant DB round-trips
// during parallel dashboard fetches while staying fresh within 10s).
const AUTH_CACHE_TTL_MS = 10_000;
const sessionVerifyCache = new Map<string, { value: any; expiresAt: number }>();

export function invalidateAuthCache(prefix?: string) {
  if (!prefix) {
    sessionVerifyCache.clear();
    return;
  }
  for (const key of sessionVerifyCache.keys()) {
    if (key.includes(prefix)) sessionVerifyCache.delete(key);
  }
}

function getCachedSessionLookup<T>(key: string): T | undefined {
  const hit = sessionVerifyCache.get(key);
  if (!hit) return undefined;
  if (Date.now() > hit.expiresAt) {
    sessionVerifyCache.delete(key);
    return undefined;
  }
  return hit.value as T;
}

function setCachedSessionLookup(key: string, value: any) {
  if (sessionVerifyCache.size > 500) sessionVerifyCache.clear();
  sessionVerifyCache.set(key, { value, expiresAt: Date.now() + AUTH_CACHE_TTL_MS });
}

const JWT_SECRET =
  process.env.AUTH_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  process.env.JWT_SECRET ||
  "creative_tanks_dev_secret_jwt_3847293847289347923847928347";
if (
  process.env.NODE_ENV === "production" &&
  !process.env.AUTH_SECRET &&
  !process.env.NEXTAUTH_SECRET &&
  !process.env.JWT_SECRET
) {
  console.warn("⚠️ AUTH_SECRET is not set in production environment.");
}
export const AUTH_COOKIE_NAME = "ct_admin_token";
export const CLIENT_COOKIE_NAME = "ct_client_token";
export const TEAM_COOKIE_NAME = "ct_team_token";

export interface PortalSessionUser {
  id: string;
  email: string;
  name: string;
  portalType: "client" | "team";
  company?: string;
  designation?: string;
  username?: string;
  avatar?: string;
}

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

async function resolveAdminByDecoded(decoded: SessionUser): Promise<SessionUser | null> {
  if (decoded.id === "default_super_admin") return decoded;
  const cacheKey = `admin:${decoded.id}`;
  const cached = getCachedSessionLookup<SessionUser | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const dbUser = await AdminUser.findById(decoded.id)
        .select("name email role permissions avatar isActive")
        .lean();
      if (!dbUser || !dbUser.isActive) {
        setCachedSessionLookup(cacheKey, null);
        return null;
      }
      const userObj: SessionUser = {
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
      setCachedSessionLookup(cacheKey, userObj);
      return userObj;
    }
  } catch {
    // transient DB issue: keep JWT validity
  }
  return decoded;
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = verifyToken(token);
    if (!decoded) return null;
    return resolveAdminByDecoded(decoded);
  } catch {
    return null;
  }
});

export async function getSessionFromRequest(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded) return null;
  return resolveAdminByDecoded(decoded);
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

export function signPortalToken(user: PortalSessionUser): string {
  return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyPortalToken(token: string): PortalSessionUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as PortalSessionUser;
    if (decoded?.portalType === "client" || decoded?.portalType === "team") {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

async function resolveClientByToken(token?: string): Promise<PortalSessionUser | null> {
  if (!token) return null;
  const decoded = verifyPortalToken(token);
  if (!decoded || decoded.portalType !== "client") return null;

  const cacheKey = `client:${decoded.id}`;
  const cached = getCachedSessionLookup<PortalSessionUser | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const client = await Client.findById(decoded.id)
        .select("name email company avatar accountStatus portalEnabled")
        .lean();
      if (!client || client.accountStatus !== "active" || client.portalEnabled === false) {
        setCachedSessionLookup(cacheKey, null);
        return null;
      }
      const res: PortalSessionUser = {
        id: client._id.toString(),
        email: client.email,
        name: client.name,
        company: client.company,
        avatar: client.avatar,
        portalType: "client",
      };
      setCachedSessionLookup(cacheKey, res);
      return res;
    }
  } catch {
    return null;
  }
  return decoded;
}

async function resolveTeamByToken(token?: string): Promise<PortalSessionUser | null> {
  if (!token) return null;
  const decoded = verifyPortalToken(token);
  if (!decoded || decoded.portalType !== "team") return null;

  const cacheKey = `team:${decoded.id}`;
  const cached = getCachedSessionLookup<PortalSessionUser | null>(cacheKey);
  if (cached !== undefined) return cached;

  try {
    const db = await connectToDatabase();
    if (db && isDbConnected()) {
      const member = await TeamMember.findById(decoded.id)
        .select("name email designation username avatar accountStatus")
        .lean();
      if (!member || member.accountStatus !== "active") {
        setCachedSessionLookup(cacheKey, null);
        return null;
      }
      const res: PortalSessionUser = {
        id: member._id.toString(),
        email: member.email || decoded.email,
        name: member.name,
        designation: member.designation,
        username: member.username,
        avatar: member.avatar,
        portalType: "team",
      };
      setCachedSessionLookup(cacheKey, res);
      return res;
    }
  } catch {
    return null;
  }
  return decoded;
}

export const getClientSessionUser = cache(async (): Promise<PortalSessionUser | null> => {
  try {
    const cookieStore = await cookies();
    return resolveClientByToken(cookieStore.get(CLIENT_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
});

export const getTeamSessionUser = cache(async (): Promise<PortalSessionUser | null> => {
  try {
    const cookieStore = await cookies();
    return resolveTeamByToken(cookieStore.get(TEAM_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
});

export async function requireClientApi(
  req: NextRequest
): Promise<{ client: PortalSessionUser } | { errorResponse: NextResponse }> {
  const client = await resolveClientByToken(req.cookies.get(CLIENT_COOKIE_NAME)?.value);
  if (!client) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Client authentication required" },
        { status: 401 }
      ),
    };
  }
  return { client };
}

export async function requireTeamApi(
  req: NextRequest
): Promise<{ member: PortalSessionUser } | { errorResponse: NextResponse }> {
  const member = await resolveTeamByToken(req.cookies.get(TEAM_COOKIE_NAME)?.value);
  if (!member) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Team authentication required" },
        { status: 401 }
      ),
    };
  }
  return { member };
}
