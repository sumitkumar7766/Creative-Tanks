import crypto from "node:crypto";
import { AccountInvitation } from "../models/AccountInvitation";
import { getSiteUrl } from "./site-url";

export function hashInvitationToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Generates a secure 48-hour single-use invitation token and persists only its SHA-256 hash.
 * Revokes any previous pending invitations for the same userType + targetId.
 */
export async function issueAccountInvitation(params: {
  userType: "client" | "team";
  targetId: string;
  email: string;
  createdBy: string;
  ttlHours?: number;
}) {
  const { userType, targetId, email, createdBy, ttlHours = 48 } = params;
  await AccountInvitation.updateMany(
    { userType, targetId, usedAt: { $exists: false }, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } }
  );

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashInvitationToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  const invitation = await AccountInvitation.create({
    userType,
    targetId,
    email: email.toLowerCase().trim(),
    tokenHash,
    expiresAt,
    createdBy,
  });

  const resolvedSiteUrl = getSiteUrl();
  const baseUrl =
    resolvedSiteUrl.includes("localhost") || resolvedSiteUrl.includes("127.0.0.1")
      ? (process.env.PRODUCTION_SITE_URL || "https://creativetanks.online").replace(/\/+$/, "")
      : resolvedSiteUrl;
  const path = userType === "client" ? "/client/activate" : "/team/activate";
  const activationUrl = `${baseUrl}${path}?token=${rawToken}`;

  return { invitation, rawToken, activationUrl, expiresAt };
}

export async function verifyInvitationToken(rawToken: string, userType?: "client" | "team") {
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = hashInvitationToken(rawToken.trim());
  const query: Record<string, any> = {
    tokenHash,
    usedAt: { $exists: false },
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  };
  if (userType) query.userType = userType;
  return AccountInvitation.findOne(query);
}
