import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_FILE = /\.(.*)$/;
const LOCALES = ["az", "ru", "en"];
const DEFAULT_LOCALE = "az";

function decodeJwt(token: string): any {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const rawData = atob(base64);
    const jsonPayload = decodeURIComponent(
      rawData
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static files, Next internals, and api endpoints
  if (
    PUBLIC_FILE.test(pathname) ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes("favicon.ico") ||
    pathname.includes("swagger.json")
  ) {
    return NextResponse.next();
  }

  // Server-side authentication check for admin panel routes
  const isAdminPath = pathname.startsWith("/admin") || LOCALES.some(l => pathname.startsWith(`/${l}/admin`));
  if (isAdminPath) {
    const tokenCookie = request.cookies.get("token");
    const token = tokenCookie?.value;
    let isAdmin = false;

    if (token && token.split(".").length === 3) {
      const decoded = decodeJwt(token);
      if (decoded) {
        const roleClaim = decoded.role || decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        if (roleClaim) {
          const roles = Array.isArray(roleClaim) ? roleClaim : [roleClaim];
          isAdmin = roles.some((r: string) => r.toLowerCase() === "admin" || r.toLowerCase() === "manager");
        }
      }
    }

    if (!isAdmin) {
      const segments = pathname.split("/").filter(Boolean);
      const possibleLocale = segments[0];
      const locale = LOCALES.includes(possibleLocale) ? possibleLocale : DEFAULT_LOCALE;

      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
  }

  // Split path segments
  const segments = pathname.split("/");
  const firstSegment = segments[1]; // segment after the initial slash

  // Check if first segment is a supported locale
  const hasLocale = LOCALES.includes(firstSegment);

  if (hasLocale) {
    // Prevent nested locales like /ru/az/ or duplicate locales like /az/az/
    // Check if there are other locale segments in the path and clean them up
    let hasDuplicate = false;
    const cleanedSegments = [segments[0], segments[1]];
    for (let i = 2; i < segments.length; i++) {
      if (LOCALES.includes(segments[i])) {
        hasDuplicate = true;
      } else if (segments[i] !== "") {
        cleanedSegments.push(segments[i]);
      }
    }

    if (hasDuplicate) {
      request.nextUrl.pathname = cleanedSegments.join("/");
      return NextResponse.redirect(request.nextUrl);
    }

    return NextResponse.next();
  }

  // If there's no locale prefix, redirect to the default locale
  request.nextUrl.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Apply proxy to all routes except api, _next/static, _next/image, and specific static files
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|swagger.json).*)",
  ],
};
