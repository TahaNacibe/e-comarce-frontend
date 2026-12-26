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

const PROMO_REASON_KEYS = {
  NOT_FOUND: "promoNotFound",
  EXPIRED: "promoExpired",
  NOT_STARTED: "promoNotStarted",
  USAGE_LIMIT: "promoUsageLimit",
  USER_LIMIT: "promoUserLimit",
  MIN_ORDER: "promoMinOrder",
  INACTIVE: "promoInactive",
} as const;

export type PromoReasonKey = (typeof PROMO_REASON_KEYS)[keyof typeof PROMO_REASON_KEYS];

export function promoReasonKey(details: unknown): PromoReasonKey | undefined {
  const reason = typeof details === "object" && details && "reason" in details ? String((details as { reason: unknown }).reason) : "";
  return Object.prototype.hasOwnProperty.call(PROMO_REASON_KEYS, reason)
    ? PROMO_REASON_KEYS[reason as keyof typeof PROMO_REASON_KEYS]
    : undefined;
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
