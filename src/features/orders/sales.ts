import { and, eq, gte, lt, type SQL, sql } from "drizzle-orm";
import type { Queryable } from "@/db";
import { orderItemsTable, ordersTable } from "@/db/schema";
import { SALE_STATUS } from "@/features/orders/sale";

/**
 * Orders placed in [start, end), whatever their status. Deleted orders are never read: nothing in
 * the app deletes one, but the column allows it.
 */
export function placedBetween(start: Date, end: Date): SQL {
	return and(
		eq(ordersTable.isDeleted, false),
		gte(ordersTable.createdAt, start),
		lt(ordersTable.createdAt, end),
	) as SQL;
}

/** The sales placed in [start, end): the orders `isSale` accepts, as SQL. */
export function salesBetween(start: Date, end: Date): SQL {
	return and(placedBetween(start, end), eq(ordersTable.status, SALE_STATUS)) as SQL;
}

/** Revenue (a decimal string, as Postgres sums it) and order count of the sales in [start, end). */
export async function salesTotals(db: Queryable, start: Date, end: Date): Promise<{ revenue: string; orders: number }> {
	const [{ revenue, orders }] = await db
		.select({
			revenue: sql<string>`coalesce(sum(${ordersTable.total}), 0)::text`,
			orders: sql<number>`count(*)::int`,
		})
		.from(ordersTable)
		.where(salesBetween(start, end));
	return { revenue, orders };
}

/**
 * Items sold in [start, end): the quantities of the sales' order lines, as the Orders page and the
 * cart count them. A combo is one item; its add-on modifiers are not counted again.
 */
export async function itemsSold(db: Queryable, start: Date, end: Date): Promise<number> {
	const [{ items }] = await db
		.select({ items: sql<number>`coalesce(sum(${orderItemsTable.quantity}), 0)::int` })
		.from(orderItemsTable)
		.innerJoin(ordersTable, eq(ordersTable.id, orderItemsTable.orderId))
		.where(salesBetween(start, end));
	return items;
}
