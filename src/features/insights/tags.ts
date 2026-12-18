import { DESSERT_TAGS } from "@/features/catalog/tags";
import { dayStockListTags } from "@/features/inventory/tags";
import { dayOrdersTags } from "@/features/orders/tags";
import { CacheTag } from "@/lib/cache-tags";
import { type DayKey, isClosedDay } from "@/lib/shop-calendar";

/** A day not yet closed is not compiled, so its report reads today's figures live from the orders. */
export function isLiveDay(day: DayKey, today: DayKey) {
	return !isClosedDay(day, today);
}

/** Tags of reads made only of compiled analytics: the monthly trend and a month's Business Weeks. */
export const COMPILED_TAGS = [CacheTag.analytics];

/** Tags of a month's dessert sales, which show dessert names. */
export const DESSERT_SALES_TAGS = [...COMPILED_TAGS, ...DESSERT_TAGS];

/**
 * Tags of Insights › Day for `day`, on the server read and the client query alike: its compiled
 * trend, the day's stock and stock changes, the items sold from `day`'s orders, and while live,
 * today's orders, which its trend reads too.
 */
export function dayReportTags(day: DayKey, today: DayKey) {
	return [
		...new Set([
			...COMPILED_TAGS,
			...dayStockListTags(day),
			...dayOrdersTags(day),
			...(isLiveDay(day, today) ? dayOrdersTags(today) : []),
		]),
	];
}
