import type { inventoryAuditLogTable } from "@/db/schema";
import type { DayKey } from "@/lib/shop-calendar";

/** One shop day's stored counts. Desserts without a row have no stock that day. */
export type DayInventory = { dayKey: DayKey; rows: { dessertId: number; quantity: number }[] };

/** Whether selling `dessert` uses up counted stock: unlimited desserts are never counted or deducted. */
export function tracksStock(dessert: { hasUnlimitedStock: boolean }): boolean {
	return !dessert.hasUnlimitedStock;
}

/** The stored count of a dessert today; a dessert without a row that day has none. */
export type StoredCount = (dessertId: number) => number;

/** `inventory_audit_log.note` is varchar(500); a cancellation's note is its reason after this prefix. */
const MAX_AUDIT_NOTE_LENGTH = 500;
export const CANCELLATION_NOTE_PREFIX = "Order cancelled: ";
export const MAX_CANCELLATION_REASON_LENGTH = MAX_AUDIT_NOTE_LENGTH - CANCELLATION_NOTE_PREFIX.length;

/**
 * When a count reads as low. The two screens differ on purpose: the Sell tile warns the cashier
 * only near the end of what is left after the cart, while Insights flags a day's stock earlier
 * so the admin can restock.
 */
export const LOW_STOCK = {
	/** Sell: what is left after the cart, below this. */
	sellTileBelow: 5,
	/** Insights › Day: the stored count, at or below this. */
	insightsAtMost: 10,
} as const;

export type CountableDessert = { id: number; enabled: boolean; hasUnlimitedStock: boolean };

/** Only desserts on sale whose stock is tracked are counted. */
export function isCounted(dessert: CountableDessert): boolean {
	return dessert.enabled && tracksStock(dessert);
}

/** A listed dessert with its count on one shop day (0 without a row). */
export type DessertStock = CountableDessert & { name: string; currentStock: number };

export type StockChangeAction = (typeof inventoryAuditLogTable.$inferSelect)["action"];

export type StockChange = {
	id: number;
	action: StockChangeAction;
	previousQuantity: number;
	newQuantity: number;
	orderId: number | null;
	createdAt: string;
	note: string | null;
	dessertName: string;
};

/** The latest changes to a day's stock (at most the limit read), and how many it has in all. */
export type StockChanges = { entries: StockChange[]; total: number };
