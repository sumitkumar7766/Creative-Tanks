import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.AUTH_SECRET || "creative_tanks_dev_secret_jwt_3847293847289347923847928347";
export const AUTH_COOKIE_NAME = "ct_admin_token";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "content_manager" | "project_manager" | "enquiry_manager";
  permissions: string[];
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
  } catch (err) {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function getSessionFromRequest(req: NextRequest): SessionUser | null {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function checkRolePermission(
  user: SessionUser | null,
  requiredRole?: "super_admin" | "content_manager" | "project_manager" | "enquiry_manager"
): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (!requiredRole) return true;
  return user.role === requiredRole;
}
