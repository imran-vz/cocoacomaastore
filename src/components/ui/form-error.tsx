import { CircleAlert } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Why an action failed, next to the form that ran it (DESIGN.md §Feedback). It stays until the
 * next attempt, so a reason too long for a button flash can still be read in full.
 */
export function FormError({ children, className }: { children: React.ReactNode; className?: string }) {
	if (!children) return null;
	return (
		<p role="alert" className={cn("flex items-start gap-1.5 text-sm font-medium text-destructive", className)}>
			<CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
			<span className="min-w-0 break-words">{children}</span>
		</p>
	);
}
