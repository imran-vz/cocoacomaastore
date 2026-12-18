import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import type { Transaction } from "@/db";
import { dessertComboItemsTable, dessertCombosTable, dessertsTable } from "@/db/schema";

/**
 * Every transaction that locks catalog rows takes them through here: combos (with their add-on
 * rows) before desserts, each in id order, and a day's stock rows (`lockDayStock`) after both. Order
 * saves and catalog edits then queue behind each other instead of deadlocking.
 */

type Strength = "no key update" | "share" | "update";

/** Locks combos and their add-on rows. Absent ids are missing from the result. */
export async function lockCombos(tx: Transaction, comboIds: readonly number[]) {
	if (comboIds.length === 0) return { combos: [], items: [] };
	const ids = [...new Set(comboIds)];
	const combos = await tx
		.select({
			id: dessertCombosTable.id,
			name: dessertCombosTable.name,
			baseDessertId: dessertCombosTable.baseDessertId,
			overridePrice: dessertCombosTable.overridePrice,
			enabled: dessertCombosTable.enabled,
			isDeleted: dessertCombosTable.isDeleted,
		})
		.from(dessertCombosTable)
		.where(inArray(dessertCombosTable.id, ids))
		.orderBy(asc(dessertCombosTable.id))
		.for("no key update");
	const items = await tx
		.select({
			comboId: dessertComboItemsTable.comboId,
			dessertId: dessertComboItemsTable.dessertId,
			quantity: dessertComboItemsTable.quantity,
		})
		.from(dessertComboItemsTable)
		.where(inArray(dessertComboItemsTable.comboId, ids))
		.orderBy(asc(dessertComboItemsTable.comboId), asc(dessertComboItemsTable.dessertId))
		.for("no key update");
	return { combos, items };
}

const dessertColumns = {
	id: dessertsTable.id,
	name: dessertsTable.name,
	price: dessertsTable.price,
	kind: dessertsTable.kind,
	enabled: dessertsTable.enabled,
	isDeleted: dessertsTable.isDeleted,
	isOutOfStock: dessertsTable.isOutOfStock,
	hasUnlimitedStock: dessertsTable.hasUnlimitedStock,
	sequence: dessertsTable.sequence,
};

/** Locks the desserts `dessertIds` names (`all`: every dessert still in the catalog). Absent ids are missing from the result. */
export function lockDesserts(tx: Transaction, dessertIds: readonly number[] | "all", strength: Strength) {
	return tx
		.select(dessertColumns)
		.from(dessertsTable)
		.where(
			dessertIds === "all" ? eq(dessertsTable.isDeleted, false) : inArray(dessertsTable.id, [...new Set(dessertIds)]),
		)
		.orderBy(asc(dessertsTable.id))
		.for(strength);
}

/** A dessert row as `lockDesserts` returns it. */
export type LockedDessert = Awaited<ReturnType<typeof lockDesserts>>[number];
