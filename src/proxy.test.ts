import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { AREAS, homeOf, LOGIN_PATH } from "@/features/access/area";
import { config, proxy } from "@/proxy";

const ORIGIN = "http://localhost:3000";

function visit(path: string, cookie?: string) {
	return proxy(new NextRequest(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} }));
}

describe("proxy", () => {
	it("runs on the root redirect and every page of both areas", () => {
		const paths = [
			"/",
			...AREAS.flatMap((area) => [homeOf(area), `${homeOf(area)}/orders`, `${homeOf(area)}/settings/upi`]),
		];
		for (const url of paths) expect(unstable_doesMiddlewareMatch({ config, url }), url).toBe(true);
	});

	it("leaves sign-in, the API and static files alone", () => {
		for (const url of [LOGIN_PATH, "/api/orders", "/api/auth/get-session", "/favicon.png", "/manifest.webmanifest"]) {
			expect(unstable_doesMiddlewareMatch({ config, url }), url).toBe(false);
		}
	});

	it("sends visitors without a session cookie to sign in", () => {
		const response = visit("/admin/orders");
		expect(response.status).toBe(307);
		expect(response.headers.get("location")).toBe(`${ORIGIN}${LOGIN_PATH}`);
	});

	it("lets requests with a Better Auth session cookie through, over http and https", () => {
		for (const cookie of ["better-auth.session_token=token.sig", "__Secure-better-auth.session_token=token.sig"]) {
			const response = visit("/manager", cookie);
			expect(response.headers.get("location"), cookie).toBeNull();
			expect(response.headers.get("x-middleware-next"), cookie).toBe("1");
		}
	});

	it("ignores unrelated cookies", () => {
		expect(visit("/admin", "sidebar_state=false").status).toBe(307);
	});
});
