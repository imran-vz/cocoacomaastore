import type { ComboCatalog, Dessert } from "@/features/catalog/queries";
import { COMBO_READ_TAGS, DESSERT_TAGS } from "@/features/catalog/tags";
import { snapshotEndpoint, snapshotQuery } from "@/lib/snapshot";

export const dessertsEndpoint = snapshotEndpoint<Dessert[]>("/api/desserts");

/** Every dessert in the catalog, hidden ones included. */
export const dessertsQuery = snapshotQuery(dessertsEndpoint, { queryKey: ["catalog", "desserts"], tags: DESSERT_TAGS });

export const comboCatalogEndpoint = snapshotEndpoint<ComboCatalog>("/api/combos");

export const comboCatalogQuery = snapshotQuery(comboCatalogEndpoint, {
	queryKey: ["catalog", "combos"],
	tags: COMBO_READ_TAGS,
});
