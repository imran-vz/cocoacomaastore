import { snapshotRoute } from "@/features/access/route";
import { staffAccountsEndpoint } from "@/features/staff/client";
import { listStaffAccounts } from "@/features/staff/queries";

export const GET = snapshotRoute(staffAccountsEndpoint, "admin", listStaffAccounts);
