"use client";

import { useCallback, useMemo, useState } from "react";
import { saveTodayStock } from "@/features/inventory/actions";
import type { CountableDessert } from "@/features/inventory/shapes";
import {
	draftsAfterConflict,
	draftsAfterSave,
	editDraft,
	pendingStock,
	type StockDrafts,
} from "@/features/inventory/stock-count";
import type { TodayInventory } from "@/features/inventory/use-today-inventory";
import { type ActionResult, useRunAction } from "@/lib/action-result";

/**
 * Typing and saving today's counts for `desserts`, over the stored counts in `inventory`. `save`
 * answers with how many counts it saved, or why it saved none; that reason stays in `error` until
 * the next edit, discard or save.
 */
export function useStockCount(desserts: readonly CountableDessert[], inventory: TodayInventory) {
	const runAction = useRunAction();
	const { storedCount, refresh } = inventory;
	const [drafts, setDrafts] = useState<StockDrafts>(new Map());
	const [isSaving, setIsSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const pending = useMemo(() => pendingStock(desserts, drafts), [desserts, drafts]);

	const edit = useCallback(
		(dessertId: number, value: string) => {
			setError(null);
			setDrafts((current) => editDraft(current, dessertId, value, storedCount(dessertId)));
		},
		[storedCount],
	);

	// Saving or conflicting drops drafts, so the stored counts are refetched before the fields fall back to them.
	const write = useCallback(async (): Promise<ActionResult<number>> => {
		if (pending.invalid) return { ok: false, error: pending.invalid };
		if (pending.updates.length === 0) return { ok: true, data: 0 };

		setIsSaving(true);
		try {
			const result = await runAction(saveTodayStock(pending.updates), { fallback: "Failed to save" });
			if (!result.ok) return result;
			if (result.data.status === "conflict") {
				const { conflictedIds } = result.data;
				await refresh();
				setDrafts((current) => draftsAfterConflict(current, conflictedIds));
				return { ok: false, error: "Stock changed — review and save again" };
			}
			setDrafts((current) => draftsAfterSave(current, pending.updates));
			return { ok: true, data: pending.updates.length };
		} finally {
			setIsSaving(false);
		}
	}, [pending, refresh, runAction]);

	const save = useCallback(async () => {
		setError(null);
		const result = await write();
		if (!result.ok) setError(result.error);
		return result;
	}, [write]);

	return {
		countText: (dessertId: number) => drafts.get(dessertId)?.value ?? String(storedCount(dessertId)),
		startingCount: (dessertId: number) => drafts.get(dessertId)?.base ?? storedCount(dessertId),
		changedIds: pending.changedIds,
		hasChanges: pending.changedIds.size > 0,
		edit,
		discard: () => {
			setError(null);
			setDrafts(new Map());
		},
		save,
		isSaving,
		error,
	};
}

export type StockCount = ReturnType<typeof useStockCount>;
