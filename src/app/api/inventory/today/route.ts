import { snapshotRoute } from "@/features/access/route";
import { todayInventoryEndpoint } from "@/features/inventory/client";
import { getTodayInventory } from "@/features/inventory/daily-inventory";

export const GET = snapshotRoute(todayInventoryEndpoint, "staff", getTodayInventory);
