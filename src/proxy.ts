import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  verifyToken,
  verifyAdminToken,
  SESSION_COOKIE_NAME,
  ADMIN_COOKIE_NAME,
} from "@/lib/auth/jwt";

// Routes that don't require authentication
const PUBLIC_ROUTES = ["/acceso"];
// API routes that are public
const PUBLIC_API_ROUTES = ["/api/auth/login"];
// Routes that require admin cookie
const ADMIN_ROUTES = ["/admin", "/api/admin"];

// Modo mantenimiento: toda la web muestra el aviso y la API responde 503.
// Para desactivarlo, cambia a false.
const MAINTENANCE_MODE = true;
const MAINTENANCE_PATH = "/mantenimiento";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Maintenance mode ─────────────────────────────────────────────
  if (MAINTENANCE_MODE) {
    if (pathname === MAINTENANCE_PATH) {
      return NextResponse.next();
    }
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Plataforma en mantenimiento" },
        { status: 503 }
      );
    }
    return NextResponse.redirect(new URL(MAINTENANCE_PATH, request.url));
  }
  if (pathname === MAINTENANCE_PATH) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // ── Admin routes ─────────────────────────────────────────────────
  if (ADMIN_ROUTES.some((r) => pathname.startsWith(r))) {
    // Admin login endpoints are always public (no cookie yet)
    if (pathname === "/admin/login" || pathname === "/api/admin/login") {
      return NextResponse.next();
    }

    const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

    if (!adminCookie || !(await verifyAdminToken(adminCookie))) {
      // API routes → return JSON 401, not an HTML redirect
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  // ── Public API routes ─────────────────────────────────────────────
  if (PUBLIC_API_ROUTES.some((r) => pathname.startsWith(r))) {
    return NextResponse.next();
  }

  // ── API routes — require valid JWT ────────────────────────────────
  if (pathname.startsWith("/api/")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    const session = await verifyToken(token);
    if (!session) {
      const response = NextResponse.json(
        { error: "Sesión expirada" },
        { status: 401 }
      );
      response.cookies.delete(SESSION_COOKIE_NAME);
      return response;
    }
    return NextResponse.next();
  }

  // ── Public pages ──────────────────────────────────────────────────
  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next();
  }

  // ── Protected pages — require valid JWT ───────────────────────────
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/acceso", request.url));
  }
  const session = await verifyToken(token);
  if (!session) {
    const response = NextResponse.redirect(new URL("/acceso", request.url));
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public folder files
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
