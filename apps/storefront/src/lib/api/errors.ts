import type { ErrorCode } from "@repo/shared";

export class ApiError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
    public readonly requestId?: string,
    public readonly retryAfterSeconds?: number,
  ) { super(message); this.name = "ApiError"; }

  get isAuth() { return this.code === "UNAUTHENTICATED" || this.code === "TOKEN_EXPIRED"; }
  get isThrottle() { return this.code === "RATE_LIMITED" || this.code === "TIMED_OUT"; }
}

export const PROMO_REASONS: Record<string, string> = {
  NOT_FOUND: "That code doesn't exist.",
  EXPIRED: "That code has expired.",
  NOT_STARTED: "That code isn't active yet.",
  USAGE_LIMIT: "That code has reached its usage limit.",
  USER_LIMIT: "You've already used that code the maximum number of times.",
  MIN_ORDER: "Your order doesn't reach the minimum for this code.",
  INACTIVE: "That code isn't active.",
};

export function promoReasonText(details: unknown): string {
  const reason = typeof details === "object" && details && "reason" in details ? String((details as { reason: unknown }).reason) : "";
  return PROMO_REASONS[reason] ?? "That code can't be applied to this order.";
}

export function friendlyMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.isThrottle) {
      const s = err.retryAfterSeconds;
      return s ? `Too many requests. Try again in ${s} second${s === 1 ? "" : "s"}.` : "Too many requests. Try again in a moment.";
    }
    if (err.code === "INTERNAL_ERROR") return "Something went wrong on our side. Try again.";
    return err.message;
  }
  return "Something went wrong. Try again.";
}
