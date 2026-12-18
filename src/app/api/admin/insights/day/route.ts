import { snapshotRoute } from "@/features/access/route";
import { insightsEndpoints } from "@/features/insights/client";
import { getDashboardReport } from "@/features/insights/reporting";

export const GET = snapshotRoute(insightsEndpoints.day, "admin", getDashboardReport);
