import type { Metadata } from "next";
import { DayRoute } from "@/features/insights/insights-routes";
import { pageMetadata } from "@/features/shell/routes";
import type { SearchParams } from "@/lib/search-params";

export const metadata: Metadata = pageMetadata("/admin/dashboard");

export default function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
	return <DayRoute searchParams={searchParams} />;
}
