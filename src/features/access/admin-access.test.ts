import { betterAuth } from "better-auth";
import { admin, testUtils } from "better-auth/plugins";
import { describe, expect, it } from "vitest";
import { adminPluginOptions } from "@/features/access/admin-access";
import { ROLE } from "@/features/access/area";

const baseURL = "http://localhost:3000";

function createTestAuth() {
	return betterAuth({
		baseURL,
		secret: "test-only-admin-access-secret-0001",
		plugins: [admin(adminPluginOptions), testUtils()],
	});
}

function request(method: "GET" | "POST", path: string, headers: Headers, body: Record<string, unknown>) {
	const requestHeaders = new Headers(headers);
	requestHeaders.set("origin", baseURL);
	if (method === "GET") {
		const query = new URLSearchParams(Object.entries(body).map(([key, value]) => [key, String(value)]));
		return new Request(`${baseURL}/api/auth${path}?${query}`, { method, headers: requestHeaders });
	}
	requestHeaders.set("content-type", "application/json");
	return new Request(`${baseURL}/api/auth${path}`, { method, headers: requestHeaders, body: JSON.stringify(body) });
}

async function createAdminSession(auth: ReturnType<typeof createTestAuth>, id: string) {
	const context = await auth.$context;
	const adminUser = context.test.createUser({
		id,
		email: `${id}@example.com`,
		name: "Test Administrator",
		role: "admin",
	});
	await context.test.saveUser(adminUser);
	const { headers } = await context.test.login({ userId: adminUser.id });
	return { context, headers };
}

async function createTarget(context: Awaited<ReturnType<typeof createAdminSession>>["context"], id: string) {
	const target = context.test.createUser({ id, email: `${id}@example.com`, name: "Original Name", role: "user" });
	await context.test.saveUser(target);
	const { token } = await context.test.login({ userId: target.id });
	return { id: target.id, sessionToken: token };
}

/** Every admin-plugin endpoint, with the permission Better Auth checks before running it. */
const ADMIN_ENDPOINTS = [
	{ method: "POST", path: "/admin/create-user", permission: "user:create" },
	{ method: "GET", path: "/admin/list-users", permission: "user:list" },
	{ method: "GET", path: "/admin/get-user", permission: "user:get" },
	{ method: "POST", path: "/admin/update-user", permission: "user:update" },
	{ method: "POST", path: "/admin/set-role", permission: "user:set-role" },
	{ method: "POST", path: "/admin/remove-user", permission: "user:delete" },
	{ method: "POST", path: "/admin/ban-user", permission: "user:ban" },
	{ method: "POST", path: "/admin/unban-user", permission: "user:ban" },
	{ method: "POST", path: "/admin/impersonate-user", permission: "user:impersonate" },
	{ method: "POST", path: "/admin/set-user-password", permission: "user:set-password" },
	{ method: "POST", path: "/admin/list-user-sessions", permission: "session:list" },
	{ method: "POST", path: "/admin/revoke-user-session", permission: "session:revoke" },
	{ method: "POST", path: "/admin/revoke-user-sessions", permission: "session:revoke" },
] as const;

function bodyFor(path: (typeof ADMIN_ENDPOINTS)[number]["path"], target: { id: string; sessionToken: string }) {
	switch (path) {
		case "/admin/create-user":
			return { email: "direct-create@example.com", name: "Direct", password: "test-password-123", role: "user" };
		case "/admin/list-users":
			return {};
		case "/admin/get-user":
			return { id: target.id };
		case "/admin/update-user":
			return { userId: target.id, data: { name: "Updated Name" } };
		case "/admin/set-role":
			return { userId: target.id, role: "admin" };
		case "/admin/set-user-password":
			return { userId: target.id, newPassword: "replacement-password-123" };
		case "/admin/revoke-user-session":
			return { sessionToken: target.sessionToken };
		default:
			return { userId: target.id };
	}
}

describe("application Admin access policy", () => {
	it("allows trusted server code to provision both supported roles", async () => {
		const auth = createTestAuth();

		for (const role of Object.values(ROLE)) {
			const result = await auth.api.createUser({
				body: {
					email: `created-${role}@example.com`,
					name: `Created ${role}`,
					password: "test-password-123",
					role,
				},
			});

			expect(result.user.role).toBe(role);
		}
	});

	it("grants the admin role no admin-plugin permission", () => {
		const roles = adminPluginOptions.roles as Record<string, { statements: Record<string, readonly string[]> }>;
		expect(roles.admin?.statements).toEqual({ user: [], session: [] });
	});

	it.each(ADMIN_ENDPOINTS)("refuses a signed-in administrator $path ($permission)", async ({ method, path }) => {
		const auth = createTestAuth();
		const { context, headers } = await createAdminSession(auth, "acting-admin");
		const target = await createTarget(context, "target-user");

		const response = await auth.handler(request(method, path, headers, bodyFor(path, target)));

		expect(response.status).toBe(403);
	});

	it("leaves the target untouched after refused writes", async () => {
		const auth = createTestAuth();
		const { context, headers } = await createAdminSession(auth, "acting-admin");
		const target = await createTarget(context, "target-user");

		for (const { method, path } of ADMIN_ENDPOINTS) {
			await auth.handler(request(method, path, headers, bodyFor(path, target)));
		}

		const stored = (await context.internalAdapter.findUserById(target.id)) as {
			name: string;
			role?: string;
			banned?: boolean | null;
		} | null;
		expect(stored).toMatchObject({ name: "Original Name", role: "user" });
		expect(stored?.banned ?? false).toBe(false);
		expect(await context.internalAdapter.findSession(target.sessionToken)).not.toBeNull();
		expect(await context.internalAdapter.findUserByEmail("direct-create@example.com")).toBeNull();
	});
});
