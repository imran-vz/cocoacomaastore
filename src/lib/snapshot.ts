import { type QueryClient, type QueryKey, queryOptions, skipToken } from "@tanstack/react-query";

/**
 * Snapshot reads: a guarded server read answered by one of the app's API routes and refetched by a
 * client query that pages seed with what they rendered (`useSeededQuery`). Each read is declared
 * once as a `SnapshotEndpoint`; its route (`snapshotRoute`) and its client queries (`snapshotQuery`)
 * both take it, so the URL, the search param and the data type cannot drift apart.
 */

declare module "@tanstack/react-query" {
	interface Register {
		/** `tags`: the cache tags (`@/lib/cache-tags`) of the server read behind the query. */
		queryMeta: { tags: readonly string[] };
	}
}

/**
 * Data a server read returned, and when (server clock). A query can tell which of two copies is
 * newer by comparing server read times only.
 */
export type ServerSnapshot<T> = { readonly data: T; readonly readAt: number };

export async function snapshot<T>(read: Promise<T>): Promise<ServerSnapshot<T>> {
	const data = await read;
	return { data, readAt: Date.now() };
}

/** The search param a keyed endpoint reads its key from, and how the route parses it. */
type EndpointKey<Key> = { param: string; parse: (value: string | null) => Key | null };

/** A snapshot read's route: its path under `src/app`, and its key param when it takes one. */
export type SnapshotEndpoint<T, Key = void> = {
	readonly path: string;
	readonly key?: EndpointKey<Key>;
	/** Ties the endpoint to the data its route answers with; never set. */
	readonly data?: (value: T) => T;
};

export function snapshotEndpoint<T>(path: string): SnapshotEndpoint<T>;
export function snapshotEndpoint<T, Key extends string>(path: string, key: EndpointKey<Key>): SnapshotEndpoint<T, Key>;
export function snapshotEndpoint<T, Key>(path: string, key?: EndpointKey<Key>): SnapshotEndpoint<T, Key> {
	return { path, key };
}

/** A non-2xx answer from one of the app's own API routes; `status` 401 means the session has ended. */
export class HttpError extends Error {
	constructor(
		readonly status: number,
		path: string,
	) {
		super(`GET ${path} failed (${status})`);
		this.name = "HttpError";
	}
}

async function fetchSnapshot<T>(url: string, signal: AbortSignal): Promise<ServerSnapshot<T>> {
	const response = await fetch(url, { cache: "no-store", signal });
	if (!response.ok) throw new HttpError(response.status, url);
	return response.json() as Promise<ServerSnapshot<T>>;
}

function urlOf<T, Key>(endpoint: SnapshotEndpoint<T, Key>, key: Key): string {
	if (!endpoint.key) return endpoint.path;
	return `${endpoint.path}?${new URLSearchParams({ [endpoint.key.param]: String(key) })}`;
}

function snapshotData<T>(snapshot: ServerSnapshot<T>): T {
	return snapshot.data;
}

/**
 * Options of a client query of `endpoint`: cached as the snapshot, selecting its data, and carrying
 * the cache `tags` of the server read behind it. A `null` key holds the query until there is
 * something to read.
 */
export function snapshotQuery<T, Key, TKey extends QueryKey = QueryKey>(
	endpoint: SnapshotEndpoint<T, Key>,
	{
		key,
		tags,
		...options
	}: { key?: Key | null; queryKey: TKey; tags: readonly string[]; staleTime?: number; gcTime?: number },
) {
	return queryOptions<ServerSnapshot<T>, Error, T, TKey>({
		...options,
		queryFn: key === null ? skipToken : ({ signal }) => fetchSnapshot<T>(urlOf(endpoint, key as Key), signal),
		select: snapshotData<T>,
		meta: { tags },
	});
}

/**
 * The client side of a server tag refresh: invalidates every query whose `meta.tags` names one of
 * `tags`. Resolves once the queries on screen have refetched.
 */
export function invalidateTags(queryClient: QueryClient, tags: readonly string[]) {
	return queryClient.invalidateQueries({
		predicate: (query) => query.meta?.tags.some((tag) => tags.includes(tag)) ?? false,
	});
}
