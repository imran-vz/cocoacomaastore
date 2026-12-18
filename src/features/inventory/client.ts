import type { DayInventory } from "@/features/inventory/shapes";
import { dayInventoryTags } from "@/features/inventory/tags";
import type { DayKey } from "@/lib/shop-calendar";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

export const todayInventoryEndpoint = snapshotEndpoint<DayInventory>("/api/inventory/today");

/**
 * The stock of the shop's current day, as the server reckons it; `day` is the day it last answered
 * for.
 */
export function todayInventoryQuery(day: DayKey) {
	return snapshotQuery(todayInventoryEndpoint, {
		queryKey: ["inventory", "today"],
		tags: dayInventoryTags(day),
		// Every till sells from the same stock, so counts go stale sooner than other screens.
		staleTime: 30_000,
	});
}
