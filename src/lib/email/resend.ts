import crypto from "crypto";
import { Resend } from "resend";

let cachedClient: Resend | null = null;
let cachedKey = "";

export function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY || "";
  if (!key || key.includes("xxxx")) return null;
  if (!cachedClient || cachedKey !== key) {
    cachedClient = new Resend(key);
    cachedKey = key;
  }
  return cachedClient;
}

/**
 * Verifies Svix/Resend webhook signature headers when RESEND_WEBHOOK_SECRET is configured.
 */
export function verifyResendWebhookSignature(
  rawBody: string,
  headers: {
    svixId: string | null;
    svixTimestamp: string | null;
    svixSignature: string | null;
  }
): boolean {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return false;
  if (!headers.svixId || !headers.svixTimestamp || !headers.svixSignature) return false;

  // Reject stale timestamps (> 5 minutes)
  const tsNum = Number(headers.svixTimestamp);
  if (Number.isNaN(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > 300) {
    return false;
  }

  const cleanSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  const secretBytes = Buffer.from(cleanSecret, "base64");
  const signedContent = `${headers.svixId}.${headers.svixTimestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");

  const signatures = headers.svixSignature.split(" ").map((s) => s.split(",")[1] || s);
  return signatures.some((sig) => {
    try {
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
    } catch {
      return false;
    }
  });
}
