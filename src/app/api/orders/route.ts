import { snapshotRoute } from "@/features/access/route";
import { dayOrdersEndpoint } from "@/features/orders/client";
import { getDayOrders } from "@/features/orders/queries";

export const GET = snapshotRoute(dayOrdersEndpoint, "staff", getDayOrders);
