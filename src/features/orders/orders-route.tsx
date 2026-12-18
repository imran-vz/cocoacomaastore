import "server-only";

import type { Area } from "@/features/access/area";
import { canBrowsePastDays } from "@/features/orders/contract";
import { ORDERS_DATE_PARAM } from "@/features/orders/links";
import { OrdersPage } from "@/features/orders/orders-page";
import { getDayOrders } from "@/features/orders/queries";
import { type SearchParams, searchParam } from "@/lib/search-params";
import { parseDayKey } from "@/lib/shop-calendar";
import { snapshot } from "@/lib/snapshot";

/** The Orders route for `area`: the page opens on the day its URL picks, where the area may pick one. */
export function OrdersRoute({ area, searchParams }: { area: Area; searchParams: SearchParams }) {
	const initial = searchParam(searchParams, ORDERS_DATE_PARAM).then((picked) => {
		const day = canBrowsePastDays(area) ? parseDayKey(picked) : null;
		return snapshot(getDayOrders(day ?? undefined));
	});
	return <OrdersPage area={area} initial={initial} />;
}
