import type { AdminUpiAccount } from "@/features/upi/shapes";
import { UPI_TAGS } from "@/features/upi/tags";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

export const upiAccountsEndpoint = snapshotEndpoint<AdminUpiAccount[]>("/api/admin/upi");

export const upiAccountsQuery = snapshotQuery(upiAccountsEndpoint, { queryKey: ["upi", "accounts"], tags: UPI_TAGS });
