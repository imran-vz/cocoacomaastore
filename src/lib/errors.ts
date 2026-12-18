/** An error whose message is written for staff and is safe to show in the UI. */
export class UserFacingError extends Error {
	override name = "UserFacingError";
}

const DATABASE_UNAVAILABLE_MESSAGE = "Database is unavailable. Please try again.";

export class DatabaseUnavailableError extends UserFacingError {
	override name = "DatabaseUnavailableError";

	constructor(options?: { cause?: unknown }) {
		super(DATABASE_UNAVAILABLE_MESSAGE, options);
	}
}

const MAX_CAUSE_DEPTH = 6;

/** The error followed by its `cause`s, outermost first (at most six, in case a chain loops). */
export function* causeChain(error: unknown): Generator<object> {
	let current = error;
	for (let depth = 0; depth < MAX_CAUSE_DEPTH && current && typeof current === "object"; depth += 1) {
		yield current;
		current = (current as { cause?: unknown }).cause;
	}
}

function stringField(error: object, field: string): string | undefined {
	const value = (error as Record<string, unknown>)[field];
	return typeof value === "string" ? value : undefined;
}

/**
 * Connection-level failures, by `code`: Node's socket layer, postgres.js's own connection errors,
 * and Postgres SQLSTATEs for too many connections (53300), operator intervention (57P01–57P03)
 * and the connection exception class (08xxx).
 */
const UNAVAILABLE_CODES = new Set([
	"ECONNREFUSED",
	"ECONNRESET",
	"ETIMEDOUT",
	"ENOTFOUND",
	"EHOSTUNREACH",
	"CONNECT_TIMEOUT",
	"CONNECTION_CLOSED",
	"CONNECTION_ENDED",
	"CONNECTION_DESTROYED",
	"53300",
	"57P01",
	"57P02",
	"57P03",
]);

function isUnavailableCode(code: string): boolean {
	return UNAVAILABLE_CODES.has(code) || /^08[0-9A-Z]{3}$/.test(code);
}

export function isDatabaseUnavailableError(error: unknown): boolean {
	for (const link of causeChain(error)) {
		if (link instanceof DatabaseUnavailableError) return true;
		const code = stringField(link, "code");
		if (code && isUnavailableCode(code)) return true;
	}
	return false;
}

/** Whether `error`, or one of its causes, is Postgres refusing a write that breaks the unique index `constraint`. */
export function isUniqueViolation(error: unknown, constraint: string): boolean {
	for (const link of causeChain(error)) {
		if (stringField(link, "code") === "23505" && stringField(link, "constraint_name") === constraint) return true;
	}
	return false;
}

/** The message staff should see for `error`, or `undefined` when it is an unexpected failure. */
export function userFacingMessage(error: unknown): string | undefined {
	if (isDatabaseUnavailableError(error)) return DATABASE_UNAVAILABLE_MESSAGE;
	for (const link of causeChain(error)) {
		if (link instanceof UserFacingError) return link.message;
	}
	return undefined;
}
