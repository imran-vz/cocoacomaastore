import Image from "next/image";

import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * Brand marks (DESIGN.md §Signature).
 *
 * - `BrandLogo`: the photo logo (`/logo.png`, cropped to its ink ring). It is the brand mark at
 *   every size: app bar, sidebar header, collapsed rail, empty states and the sign-in hero.
 */
export function BrandLogo({ size = 64, className }: { size?: number; className?: string }) {
	return (
		<span
			className={cn("relative inline-flex shrink-0 overflow-hidden rounded-full bg-card ring-1 ring-border", className)}
			style={{ width: size, height: size }}
		>
			<Image
				src="/logo.png"
				alt=""
				width={size * 2}
				height={size * 2}
				sizes={`${size}px`}
				loading="eager"
				className="size-full scale-[1.32] object-cover"
			/>
		</span>
	);
}

export function BrandWordmark({ className }: { className?: string }) {
	return <span className={cn("font-bold tracking-tight text-primary", className)}>{BRAND_NAME}</span>;
}

export function BrandLockup({ className }: { className?: string }) {
	return (
		<div className={cn("flex flex-col items-center gap-3 text-center", className)}>
			<BrandLogo size={72} className="shadow-sm" />
			<BrandWordmark className="block text-2xl" />
		</div>
	);
}
