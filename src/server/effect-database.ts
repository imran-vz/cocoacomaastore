import { Context, Data, Effect, Layer } from "effect";
import type { AppDatabase } from "@/db";
import { UserFacingError } from "@/lib/errors";

/** A failed database step of an Effect program (the analytics jobs), named for its logs. */
class BackendDatabaseError extends Data.TaggedError("BackendDatabaseError")<{
	readonly operation: string;
	readonly cause: unknown;
}> {}

type DatabaseShape = {
	readonly attempt: <A>(
		operation: string,
		run: (db: AppDatabase) => Promise<A>,
	) => Effect.Effect<A, BackendDatabaseError | UserFacingError>;
};

export function databaseService(db: AppDatabase): DatabaseShape {
	return {
		attempt: (operation, run) =>
			Effect.tryPromise({
				try: () => run(db),
				catch: (cause) => (cause instanceof UserFacingError ? cause : new BackendDatabaseError({ operation, cause })),
			}),
	};
}

export class Database extends Context.Service<Database, DatabaseShape>()("Database") {
	// `@/db` throws at import time without DATABASE_URL, so it loads only when the layer is built.
	static readonly Live = Layer.effect(
		this,
		Effect.promise(async () => databaseService((await import("@/db")).db)),
	);
}
