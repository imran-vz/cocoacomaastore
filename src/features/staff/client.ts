import type { StaffAccount } from "@/features/staff/schemas";
import { STAFF_TAGS } from "@/features/staff/tags";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

export const staffAccountsEndpoint = snapshotEndpoint<StaffAccount[]>("/api/admin/staff");

export const staffAccountsQuery = snapshotQuery(staffAccountsEndpoint, {
	queryKey: ["staff", "accounts"],
	tags: STAFF_TAGS,
});
