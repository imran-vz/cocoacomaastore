import { snapshotRoute } from "@/features/access/route";
import { dessertsEndpoint } from "@/features/catalog/client";
import { getCatalogDesserts } from "@/features/catalog/queries";

export const GET = snapshotRoute(dessertsEndpoint, "staff", getCatalogDesserts);
