import type { Metadata } from "next";
import { MonthRoute } from "@/features/insights/insights-routes";
import { pageMetadata } from "@/features/shell/routes";

export const metadata: Metadata = pageMetadata("/admin/analytics");

export default MonthRoute;
