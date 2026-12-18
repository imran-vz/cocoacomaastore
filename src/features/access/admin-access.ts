import type { AdminOptions } from "better-auth/plugins";
import { defaultAc, userAc } from "better-auth/plugins/admin/access";
import { ROLE } from "@/features/access/area";

/**
 * The app reaches the admin plugin only through `auth.api.createUser`, from trusted server code
 * without a session, which Better Auth runs without a permission check. Staff deletion and every
 * other administration task go through the app's own guarded actions, so the admin role grants no
 * `/api/auth/admin/*` endpoint: a signed-in administrator can't step around those guards.
 */
const applicationAdminRole = defaultAc.newRole({
	user: [],
	session: [],
});

const applicationAdminRoles = {
	[ROLE.admin]: applicationAdminRole,
	[ROLE.manager]: userAc,
};

// Better Auth's `AdminOptions["ac"]` type rejects its own `defaultAc` (the `newRole` signatures
// don't line up), so the options are cast; the admin-access tests pin the resulting policy.
export const adminPluginOptions = {
	defaultRole: ROLE.manager,
	adminRoles: [ROLE.admin],
	ac: defaultAc,
	roles: applicationAdminRoles,
} as unknown as AdminOptions;
