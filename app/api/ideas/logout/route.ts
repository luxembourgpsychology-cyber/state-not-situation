import { NextRequest, NextResponse } from "next/server";
import { STUDIO_COOKIE, sameStudioOrigin } from "@/lib/ideas/access";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store, max-age=0" };
  if (!sameStudioOrigin(request.headers.get("origin"), request.headers.get("host"))) return new NextResponse("Open the studio page to continue.", { status: 403, headers });
  const protocol = process.env.NODE_ENV === "production" ? "https:" : request.nextUrl.protocol;
  const response = NextResponse.redirect(new URL("/ideas/login", `${protocol}//${request.headers.get("host")}`), { status: 303, headers });
  response.cookies.set(STUDIO_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
