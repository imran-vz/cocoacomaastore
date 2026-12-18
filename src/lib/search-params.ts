/** What a Next page receives as `searchParams`. */
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The single value of the search param `name`, or null when it is missing or repeated. */
export async function searchParam(params: SearchParams, name: string): Promise<string | null> {
	const value = (await params)[name];
	return typeof value === "string" ? value : null;
}
