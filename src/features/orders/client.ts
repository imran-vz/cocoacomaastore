import { keepPreviousData } from "@tanstack/react-query";
import type { DayOrders } from "@/features/orders/contract";
import { dayOrdersTags } from "@/features/orders/tags";
import { type DayKey, parseDayKey } from "@/lib/shop-calendar";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

export const dayOrdersEndpoint = snapshotEndpoint<DayOrders, DayKey>("/api/orders", {
	param: "date",
	parse: parseDayKey,
});

/** One shop day's orders. The Orders page and Insights' sales by hour share this cache entry. */
export function dayOrdersQuery(day: DayKey) {
	return snapshotQuery(dayOrdersEndpoint, { key: day, queryKey: ["orders", day], tags: dayOrdersTags(day) });
}

/** The Orders page's query: a newly picked day keeps showing the previous one while it loads. */
export function ordersPageQuery(day: DayKey) {
	return { ...dayOrdersQuery(day), placeholderData: keepPreviousData };
}
