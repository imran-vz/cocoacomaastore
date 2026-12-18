import { snapshotRoute } from "@/features/access/route";
import { insightsEndpoints } from "@/features/insights/client";
import { getDessertSales } from "@/features/insights/reporting";

export const GET = snapshotRoute(insightsEndpoints.dessertSales, "admin", getDessertSales);
