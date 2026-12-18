import { type AppDatabase, db } from "@/db";
import { updateTags } from "@/server/next-cache";

/**
 * Runs one database write, then expires the tags of the reads that show it (fixed, or chosen from
 * the write's result) so they are fresh in this request and after. Server Actions only; the
 * action's result names the tags, so the client refreshes them too (`staffAction`).
 */
export async function writeAndRefresh<A>(
	tags: readonly string[] | ((result: A) => readonly string[]),
	run: (db: AppDatabase) => Promise<A>,
): Promise<A> {
	const result = await run(db);
	updateTags(typeof tags === "function" ? tags(result) : tags);
	return result;
}
