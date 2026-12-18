import type { Metadata } from "next";
import { OrdersRoute } from "@/features/orders/orders-route";
import { pageMetadata } from "@/features/shell/routes";
import type { SearchParams } from "@/lib/search-params";

export const metadata: Metadata = pageMetadata("/admin/orders");

export default function AdminOrders({ searchParams }: { searchParams: SearchParams }) {
	return <OrdersRoute area="admin" searchParams={searchParams} />;
}
