import type { Metadata } from "next";
import { StockRoute } from "@/features/inventory/stock-route";
import { pageMetadata } from "@/features/shell/routes";

export const metadata: Metadata = pageMetadata("/manager/inventory");

export default StockRoute;
