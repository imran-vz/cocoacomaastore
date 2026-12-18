import { asc } from "drizzle-orm";
import { dessertsTable } from "@/db/schema";

/** Sell-screen order of desserts, for a query's `orderBy`. */
export const sellOrder = [asc(dessertsTable.sequence), asc(dessertsTable.id)];

/** {@link sellOrder} for rows already read. */
export function bySellOrder(left: { sequence: number; id: number }, right: { sequence: number; id: number }) {
	return left.sequence - right.sequence || left.id - right.id;
}
