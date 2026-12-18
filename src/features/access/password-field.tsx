"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_LENGTH } from "@/features/access/password";
import { cn } from "@/lib/utils";

export function PasswordField({
	id,
	label,
	value,
	onChange,
	autoComplete,
	minLength,
	hint,
	hintTone = "muted",
	invalid,
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	autoComplete: string;
	minLength?: number;
	hint?: string;
	hintTone?: "muted" | "error";
	invalid?: boolean;
}) {
	const [visible, setVisible] = useState(false);
	const describedBy = hint ? `${id}-hint` : undefined;

	return (
		<div className="space-y-2">
			<Label htmlFor={id}>{label}</Label>
			<div className="relative">
				<Input
					id={id}
					type={visible ? "text" : "password"}
					value={value}
					onChange={(e) => onChange(e.target.value)}
					required
					minLength={minLength}
					maxLength={PASSWORD_LENGTH.max}
					autoComplete={autoComplete}
					aria-describedby={describedBy}
					aria-invalid={invalid || undefined}
					className="pr-12"
				/>
				<button
					type="button"
					onClick={() => setVisible((v) => !v)}
					aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
					aria-pressed={visible}
					className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-offset-[-5px]"
				>
					{visible ? <EyeOff className="size-5 md:size-4" /> : <Eye className="size-5 md:size-4" />}
				</button>
			</div>
			{hint ? (
				<p
					id={describedBy}
					className={cn("text-meta", hintTone === "error" ? "text-destructive" : "text-muted-foreground")}
				>
					{hint}
				</p>
			) : null}
		</div>
	);
}
