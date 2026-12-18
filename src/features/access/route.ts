import { NextResponse } from "next/server";
import type { StaffUser } from "@/features/access/area";
import { AccessError, requireAdmin, requireStaff } from "@/features/access/session";
import { type SnapshotEndpoint, snapshot } from "@/lib/snapshot";

const GUARD: Record<"staff" | "admin", () => Promise<StaffUser>> = { staff: requireStaff, admin: requireAdmin };

/**
 * The GET handler of `endpoint`: checks the session (`staff`: any staff member, `admin`: admins
 * only), then answers `read` as a `ServerSnapshot`. A keyed endpoint passes `read` the parsed key
 * and answers a missing or invalid one 400. Access failures, from the guard or from a guarded read
 * inside `read`, become 401/403.
 */
export function snapshotRoute<T, Key>(
	endpoint: SnapshotEndpoint<T, Key>,
	access: "staff" | "admin",
	read: (key: Key) => Promise<T>,
) {
	const GET = async (request: Request) => {
		try {
			await GUARD[access]();
			const { key } = endpoint;
			const value = key ? key.parse(new URL(request.url).searchParams.get(key.param)) : (undefined as Key);
			if (value === null) return NextResponse.json({ error: `Invalid ${key?.param}` }, { status: 400 });
			return NextResponse.json(await snapshot(read(value)));
		} catch (error) {
			if (error instanceof AccessError) {
				return NextResponse.json(
					{ error: error.status === 401 ? "Unauthorized" : "Forbidden" },
					{ status: error.status },
				);
			}
			throw error;
		}
	};
	return Object.assign(GET, { endpoint });
}
