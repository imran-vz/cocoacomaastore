import { orderItemModifiersTable, orderItemsTable, ordersTable } from "@/db/schema";
import { integrationDb } from "@/test/integration/database";

let orderSequence = 0;

/**
 * Inserts a one-line order straight into the tables, bypassing order placement, so a test can
 * place it at any instant and in any status. `total` is also the line's unit price.
 */
export async function seedOrder({
	dessertId,
	createdAt,
	status = "completed",
	isDeleted = false,
	total,
	quantity,
	modifier,
}: {
	dessertId: number;
	createdAt: Date;
	status?: "pending" | "completed" | "cancelled";
	isDeleted?: boolean;
	total: string;
	quantity: number;
	modifier?: { dessertId: number; quantity: number };
}) {
	orderSequence += 1;
	const [order] = await integrationDb
		.insert(ordersTable)
		.values({
			submissionId: `seeded-order-${orderSequence}`,
			requestFingerprint: orderSequence.toString(16).padStart(64, "0"),
			customerName: "Seeded",
			createdAt,
			deliveryCost: "0.00",
			total,
			status,
			isDeleted,
		})
		.returning();
	const [item] = await integrationDb
		.insert(orderItemsTable)
		.values({
			orderId: order.id,
			dessertId,
			baseDessertName: "Seeded Dessert",
			inventoryDeducted: false,
			quantity,
			unitPrice: total,
		})
		.returning();
	if (modifier) {
		await integrationDb.insert(orderItemModifiersTable).values({
			orderItemId: item.id,
			dessertId: modifier.dessertId,
			dessertName: "Topping",
			quantity: modifier.quantity,
		});
	}
	return { order, item };
}
