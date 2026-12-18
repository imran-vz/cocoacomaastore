import { snapshotRoute } from "@/features/access/route";
import { insightsEndpoints } from "@/features/insights/client";
import { getBusinessWeekRevenue } from "@/features/insights/reporting";

export const GET = snapshotRoute(insightsEndpoints.businessWeeks, "admin", getBusinessWeekRevenue);
