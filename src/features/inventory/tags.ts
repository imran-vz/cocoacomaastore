import { DESSERT_TAGS } from "@/features/catalog/tags";
import { CacheTag } from "@/lib/cache-tags";
import type { DayKey } from "@/lib/shop-calendar";

function inventoryDayTag(day: DayKey) {
	return `${CacheTag.inventory}:${day}`;
}

/**
 * Tags of one shop day's stock, on the server read and the client query alike: the day's tag,
 * and the base tag that Refresh data (`ALL_CACHE_TAGS`) expires.
 */
export function dayInventoryTags(day: DayKey) {
	return [CacheTag.inventory, inventoryDayTag(day)];
}

/** Tags of a day's stock listed by dessert (`readDayStock`, `readStockChanges`), which show dessert names. */
export function dayStockListTags(day: DayKey) {
	return [...dayInventoryTags(day), ...DESSERT_TAGS];
}

export function stockChangeTags(day: DayKey) {
	return [inventoryDayTag(day)];
}
