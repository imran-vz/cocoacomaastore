import type { AnalyticsOverview, BusinessWeekTotals, DashboardReport, DessertSales } from "@/features/insights/shapes";
import { COMPILED_TAGS, DESSERT_SALES_TAGS, dayReportTags } from "@/features/insights/tags";
import { type DayKey, type MonthKey, parseDayKey, parseMonthKey } from "@/lib/shop-calendar";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

const HOUR_MS = 60 * 60 * 1000;
/** Month figures change only when the analytics job compiles a closed period. */
const COMPILED = { staleTime: HOUR_MS, gcTime: 2 * HOUR_MS };

const byMonth = { param: "month", parse: parseMonthKey };

export const insightsEndpoints = {
	day: snapshotEndpoint<DashboardReport, DayKey>("/api/admin/insights/day", { param: "date", parse: parseDayKey }),
	months: snapshotEndpoint<AnalyticsOverview>("/api/admin/insights/months"),
	dessertSales: snapshotEndpoint<DessertSales[], MonthKey>("/api/admin/insights/dessert-sales", byMonth),
	businessWeeks: snapshotEndpoint<BusinessWeekTotals[], MonthKey>("/api/admin/insights/business-weeks", byMonth),
};

export const insightsQueries = {
	day: (day: DayKey, today: DayKey) =>
		snapshotQuery(insightsEndpoints.day, {
			key: day,
			queryKey: ["insights", "day", day],
			tags: dayReportTags(day, today),
		}),
	overview: () =>
		snapshotQuery(insightsEndpoints.months, { queryKey: ["insights", "overview"], tags: COMPILED_TAGS, ...COMPILED }),
	dessertSales: (month: MonthKey) =>
		snapshotQuery(insightsEndpoints.dessertSales, {
			key: month,
			queryKey: ["insights", "dessert-sales", month],
			tags: DESSERT_SALES_TAGS,
			...COMPILED,
		}),
	businessWeeks: (month: MonthKey | null) =>
		snapshotQuery(insightsEndpoints.businessWeeks, {
			key: month,
			queryKey: ["insights", "business-weeks", month],
			tags: COMPILED_TAGS,
			...COMPILED,
		}),
};
