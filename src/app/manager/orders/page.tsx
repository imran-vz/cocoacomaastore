import type { Metadata } from "next";
import { OrdersRoute } from "@/features/orders/orders-route";
import { pageMetadata } from "@/features/shell/routes";
import type { SearchParams } from "@/lib/search-params";

export const metadata: Metadata = pageMetadata("/manager/orders");

export default function ManagerOrders({ searchParams }: { searchParams: SearchParams }) {
	return <OrdersRoute area="manager" searchParams={searchParams} />;
}
