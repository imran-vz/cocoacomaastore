import { snapshotRoute } from "@/features/access/route";
import { upiAccountsEndpoint } from "@/features/upi/client";
import { listUpiAccounts } from "@/features/upi/queries";

export const GET = snapshotRoute(upiAccountsEndpoint, "admin", listUpiAccounts);
