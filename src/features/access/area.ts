/** The two staff workspaces. Admins work under /admin; everyone else under /manager. */
export const AREAS = ["admin", "manager"] as const;

export type Area = (typeof AREAS)[number];

/**
 * The Better Auth role of each area. Managers keep Better Auth's default role for new accounts,
 * "user", so anyone who isn't an admin works in the manager area.
 */
export const ROLE = { admin: "admin", manager: "user" } as const satisfies Record<Area, string>;

export function areaOf(role: string | null | undefined): Area {
	return role === ROLE.admin ? "admin" : "manager";
}

export function roleOf(area: Area): (typeof ROLE)[Area] {
	return ROLE[area];
}

export function homeOf(area: Area): `/${Area}` {
	return `/${area}`;
}

export type StaffUser = {
	id: string;
	name: string;
	email: string;
	area: Area;
};

export const AREA_LABEL: Record<Area, "Admin" | "Manager"> = { admin: "Admin", manager: "Manager" };

export const LOGIN_PATH = "/login";
