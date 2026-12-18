import "server-only";

import { AnalyticsContent } from "@/features/insights/analytics-content";
import { DashboardContent } from "@/features/insights/dashboard-content";
import { REPORT_DAY_PARAM } from "@/features/insights/links";
import { getAnalyticsOverview, getDashboardReport, getDessertSales } from "@/features/insights/reporting";
import { type SearchParams, searchParam } from "@/lib/search-params";
import { parseDayKey } from "@/lib/shop-calendar";
import { snapshot } from "@/lib/snapshot";

/** Insights › Day, opened on the day its URL picks (default: today). */
export function DayRoute({ searchParams }: { searchParams: SearchParams }) {
	const report = searchParam(searchParams, REPORT_DAY_PARAM).then((picked) =>
		snapshot(getDashboardReport(parseDayKey(picked) ?? undefined)),
	);
	return <DashboardContent report={report} />;
}

/** Insights › Month, opened on the latest compiled month. */
export function MonthRoute() {
	const overview = getAnalyticsOverview();
	const desserts = overview.then((data) => getDessertSales(data.latestMonth));
	return <AnalyticsContent overview={snapshot(overview)} desserts={snapshot(desserts)} />;
}
