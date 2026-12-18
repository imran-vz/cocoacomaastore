import { snapshotRoute } from "@/features/access/route";
import { comboCatalogEndpoint } from "@/features/catalog/client";
import { getComboCatalog } from "@/features/catalog/queries";

export const GET = snapshotRoute(comboCatalogEndpoint, "staff", getComboCatalog);
