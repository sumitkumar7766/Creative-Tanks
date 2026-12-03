// Lightweight sliding-window rate limiter and input sanitizer for API protection

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateStore.get(key);

  if (!entry || now > entry.resetAt) {
    const newEntry = { count: 1, resetAt: now + windowMs };
    rateStore.set(key, newEntry);
    return { allowed: true, remaining: maxRequests - 1, resetAt: newEntry.resetAt };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
}

export function resetRateLimit(key: string): void {
  rateStore.delete(key);
}

/**
 * Strip MongoDB `$` operator keys and dangerous script tags from untrusted payloads.
 */
export function sanitizeInput<T>(input: T): T {
  if (input === null || input === undefined) return input;
  if (typeof input === "string") {
    return input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") as T;
  }
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeInput(item)) as T;
  }
  if (typeof input === "object") {
    const clean: Record<string, any> = {};
    for (const [key, val] of Object.entries(input as Record<string, any>)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      clean[key] = sanitizeInput(val);
    }
    return clean as T;
  }
  return input;
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
