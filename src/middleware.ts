import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Local `next start` always reports HTTP, so only enforce HTTPS on Vercel production.
  if (process.env.VERCEL_ENV === "production" && request.headers.get("x-forwarded-proto") === "http") {
    const secureUrl = request.nextUrl.clone();
    secureUrl.protocol = "https:";
    return NextResponse.redirect(secureUrl, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
