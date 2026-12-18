import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { accountTable, userTable } from "@/db/schema";
import { bootstrapFirstAdmin } from "@/features/staff/bootstrap/bootstrap";
import { stubAuthEnv } from "@/test/integration/auth-env";
import { closeIntegrationDatabase, integrationDb, resetIntegrationData } from "@/test/integration/database";

stubAuthEnv();
vi.doMock("@/db", () => ({ db: integrationDb }));

const { createBootstrapAdminDependencies } = await import("@/features/staff/bootstrap/database");
const dependencies = createBootstrapAdminDependencies(integrationDb);

describe("first administrator bootstrap concurrency", () => {
	beforeEach(async () => {
		await resetIntegrationData();
	});

	afterAll(async () => {
		await closeIntegrationDatabase();
	});

	it("serializes different-email attempts so exactly one administrator is created", async () => {
		const attempts = await Promise.allSettled([
			bootstrapFirstAdmin(
				{
					name: "First Bootstrap",
					email: "first-bootstrap@example.invalid",
					password: "first-bootstrap-password",
				},
				dependencies,
			),
			bootstrapFirstAdmin(
				{
					name: "Second Bootstrap",
					email: "second-bootstrap@example.invalid",
					password: "second-bootstrap-password",
				},
				dependencies,
			),
		]);

		expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
		expect(attempts.filter((attempt) => attempt.status === "rejected")).toHaveLength(1);
		const [administrator] = await integrationDb.select().from(userTable);
		expect(administrator.role).toBe("admin");
		expect(["first-bootstrap@example.invalid", "second-bootstrap@example.invalid"]).toContain(administrator.email);
		expect(await integrationDb.select().from(userTable)).toHaveLength(1);
		expect(await integrationDb.select().from(accountTable)).toHaveLength(1);
	});
});
