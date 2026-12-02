import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/live/store";
import { SESSION_SECONDS, STUDIO_COOKIE, safeStudioPath, sameStudioOrigin, studioSession, validStudioPassword } from "@/lib/ideas/access";

export const runtime = "nodejs";
const localAttempts = new Map<string, { count: number; until: number }>();
const privateHeaders = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow, noarchive" };

function destination(request: NextRequest, path: string) {
  // The path is ours; use the browser's validated host behind Vercel's proxy.
  const host = request.headers.get("host")!;
  const protocol = process.env.NODE_ENV === "production" ? "https:" : request.nextUrl.protocol;
  return new URL(path, `${protocol}//${host}`);
}

function back(request: NextRequest, error: string, next = "/ideas") {
  const url = destination(request, "/ideas/login");
  url.searchParams.set("error", error);
  url.searchParams.set("next", safeStudioPath(next));
  return NextResponse.redirect(url, { status: 303, headers: privateHeaders });
}

async function limit(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const key = `ideas:login:${createHash("sha256").update(ip).digest("hex")}`;
  if (process.env.NODE_ENV === "production" || process.env.DATABASE_URL) {
    await rateLimit(key, 8, 600);
    return;
  }
  const now = Date.now();
  for (const [k, item] of localAttempts) if (item.until < now) localAttempts.delete(k);
  const item = localAttempts.get(key) ?? { count: 0, until: now + 600_000 };
  item.count += 1;
  localAttempts.set(key, item);
  if (item.count > 8) throw new Error("rate_limit");
}

export async function POST(request: NextRequest) {
  if (!sameStudioOrigin(request.headers.get("origin"), request.headers.get("host")) || request.headers.get("sec-fetch-site") === "cross-site") {
    return new NextResponse("Open the studio page to continue.", { status: 403, headers: privateHeaders });
  }
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) {
    return new NextResponse("Use the password form to continue.", { status: 415, headers: privateHeaders });
  }
  const text = await request.text();
  if (text.length > 2048) return new NextResponse("That request is too long.", { status: 413, headers: privateHeaders });
  const form = new URLSearchParams(text);
  const next = safeStudioPath(form.get("next"));
  const secret = process.env.IDEAS_STUDIO_SECRET ?? "";
  const stored = process.env.IDEAS_STUDIO_PASSWORD_HASH ?? "";
  if (secret.length < 32 || !stored) return back(request, "unavailable", next);
  try { await limit(request); }
  catch (error) {
    const limited = (error as { status?: number }).status === 429 || (error as Error).message === "rate_limit";
    return back(request, limited ? "wait" : "unavailable", next);
  }
  if (!(await validStudioPassword(form.get("password") ?? "", stored))) return back(request, "wrong", next);
  const response = NextResponse.redirect(destination(request, next), { status: 303, headers: privateHeaders });
  response.cookies.set(STUDIO_COOKIE, studioSession(secret, stored), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_SECONDS,
  });
  return response;
}
