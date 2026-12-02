import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const REDIRECTS: Record<string, string> = {
  "/features": "/admin/features",
  "/mining": "/admin/mining",
  "/settings/llm": "/admin/llm",
  "/settings/lessons": "/admin/lessons",
};

export function middleware(request: NextRequest) {
  const target = REDIRECTS[request.nextUrl.pathname];
  if (!target) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/features", "/mining", "/settings/llm", "/settings/lessons"],
};
