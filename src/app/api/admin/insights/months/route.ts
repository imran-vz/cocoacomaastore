import { snapshotRoute } from "@/features/access/route";
import { insightsEndpoints } from "@/features/insights/client";
import { getAnalyticsOverview } from "@/features/insights/reporting";

export const GET = snapshotRoute(insightsEndpoints.months, "admin", getAnalyticsOverview);
