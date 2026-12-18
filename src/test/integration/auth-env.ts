import { vi } from "vitest";

export const AUTH_TEST_BASE_URL = "http://localhost:3000";

/** The environment Better Auth needs before `@/features/access/auth` is imported. */
export function stubAuthEnv() {
	vi.stubEnv("BETTER_AUTH_SECRET", "test-only-integration-auth-secret-0001");
	vi.stubEnv("BETTER_AUTH_BASE_URL", AUTH_TEST_BASE_URL);
	vi.stubEnv("NEXT_PUBLIC_APP_URL", AUTH_TEST_BASE_URL);
}
