import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { LOGIN_PATH } from "@/features/access/area";

/**
 * Sends visitors without a session cookie to sign in before a staff screen renders, so the
 * screens can stream from a prerendered shell. Only the cookie's presence is checked here: an
 * expired or forged one gets through and is turned away by the area layout (`requireArea`), and
 * every data read checks the session itself.
 */
export function proxy(request: NextRequest) {
	if (getSessionCookie(request)) return NextResponse.next();
	return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
}

/** The root redirect and both areas. Literals, because Next reads the matcher at build time. */
export const config = { matcher: ["/", "/admin/:path*", "/manager/:path*"] };
