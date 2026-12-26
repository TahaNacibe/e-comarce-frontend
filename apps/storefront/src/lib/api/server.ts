import "server-only";
import { headers } from "next/headers";
import { randomUUID } from "node:crypto";
import type { ApiResponse, PageMeta } from "@repo/shared";
import { ApiError } from "./errors";
import { getAccessToken } from "../auth/cookies";

export interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  /** Attach the user's access token from the session cookie. Makes the request uncached. */
  auth?: boolean;
  /** Seconds. `false` = no-store. Ignored for non-GET. */
  revalidate?: number | false;
  tags?: string[];
  /** Forward the visitor IP. Reading headers() opts the route into dynamic rendering, so cached calls skip it. */
  forwardIp?: boolean;
  /** Pass a token explicitly (route handlers that just refreshed it). */
  token?: string;
}

export interface ApiResult<T> { data: T; meta?: PageMeta }

const baseUrl = () => {
  const url = process.env.API_BASE_URL;
  if (!url) throw new Error("API_BASE_URL is not set");
  return url.replace(/\/$/, "");
};

export async function apiRequest<T>(path: string, opts: ApiOptions = {}): Promise<ApiResult<T>> {
  const method = opts.method ?? "GET";
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  const url = `${baseUrl()}${path}${qs.size ? `?${qs}` : ""}`;

  const h: Record<string, string> = {
    "x-api-key": process.env.API_KEY_PUBLIC ?? "",
    "x-request-id": randomUUID(),
    accept: "application/json",
  };
  console.log("TARGET BODY DATA IS OF SHAPE : " + JSON.stringify(opts.body))
  if (opts.body !== undefined) h["content-type"] = "application/json";

  const wantsIp = opts.forwardIp || opts.auth;
  if (wantsIp) {
    const hdrs = await headers();
    const ip = hdrs.get("x-forwarded-for") ?? hdrs.get("x-real-ip");
    if (ip) h["x-forwarded-for"] = ip;
  }
  const token = opts.token ?? (opts.auth ? await getAccessToken() : undefined);
  if (token) h.authorization = `Bearer ${token}`;
  else if (opts.auth) throw new ApiError("UNAUTHENTICATED", "Sign in to continue", 401);

  const cacheable = method === "GET" && !opts.auth && opts.revalidate !== false && opts.revalidate !== undefined;
  const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {
    method, headers: h, body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  };
  if (cacheable) init.next = { revalidate: opts.revalidate as number, tags: opts.tags };
  else init.cache = "no-store";

  let res: Response;
  try { res = await fetch(url, init); }
  catch { throw new ApiError("INTERNAL_ERROR", "Can't reach the store right now. Try again shortly.", 503); }

  let json: ApiResponse<T> | undefined;
  try { json = (await res.json()) as ApiResponse<T>; } catch { /* non JSON */ }

  if (!json) throw new ApiError("INTERNAL_ERROR", "Unexpected response from the server.", res.status);
  if (!json.success) {
    const retry = Number(res.headers.get("retry-after")) || (json.error.details as { retryAfterSeconds?: number } | undefined)?.retryAfterSeconds;
    console.log(json)
    throw new ApiError(json.error.code, json.error.message, res.status, json.error.details, json.error.requestId, retry || undefined);
  }
  return { data: json.data, meta: json.meta };
}

export async function apiGet<T>(path: string, opts: Omit<ApiOptions, "method" | "body"> = {}): Promise<T> {
  return (await apiRequest<T>(path, opts)).data;
}
