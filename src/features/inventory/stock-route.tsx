import "server-only";

import { getCatalogDesserts } from "@/features/catalog/queries";
import { getTodayInventory } from "@/features/inventory/daily-inventory";
import { StockPage } from "@/features/inventory/stock-page";
import { snapshot } from "@/lib/snapshot";

/** The Stock screen, rendered from the same reads its client queries refetch. */
export function StockRoute() {
	return <StockPage desserts={snapshot(getCatalogDesserts())} inventory={snapshot(getTodayInventory())} />;
}
